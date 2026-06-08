import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { token } = useAuth();
  const allProducts = useQuery(api.products.getAll);
  const dbCartItems = useQuery(api.cart.getCartItems, token ? { token } : 'skip');

  const addToCartMutation = useMutation(api.cart.addToCart);
  const removeFromCartMutation = useMutation(api.cart.removeFromCart);
  const updateQuantityMutation = useMutation(api.cart.updateQuantity);
  const clearCartMutation = useMutation(api.cart.clearCart);
  const syncCartMutation = useMutation(api.cart.syncCart);

  // Local storage cart for guest users
  const [localCart, setLocalCart] = useState(() => {
    try {
      const saved = localStorage.getItem('uw_guest_cart');
      return saved ? JSON.parse(saved) : [];
    } catch (_) {
      return [];
    }
  });

  // Sync guest cart to local storage whenever it changes
  useEffect(() => {
    if (!token) {
      localStorage.setItem('uw_guest_cart', JSON.stringify(localCart));
    }
  }, [localCart, token]);

  // Sync guest cart to Convex when user logs in
  useEffect(() => {
    const performSync = async () => {
      if (token && localCart.length > 0) {
        try {
          const itemsToSync = localCart.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            size: item.size,
            color: item.color,
          }));
          await syncCartMutation({ token, items: itemsToSync });
          setLocalCart([]);
          localStorage.removeItem('uw_guest_cart');
          toast.success('Synced guest cart to your account!', {
            icon: '🔄',
            style: { borderRadius: '12px', background: '#18181b', color: '#fff' },
          });
        } catch (err) {
          console.error('Failed to sync guest cart:', err);
        }
      }
    };
    performSync();
  }, [token, localCart, syncCartMutation]);

  // Resolve cartItems depending on auth state
  const cartItems = useMemo(() => {
    if (token) {
      return dbCartItems || [];
    } else {
      if (!allProducts) return [];
      return localCart
        .map((item) => {
          const product = allProducts.find((p) => p._id === item.productId);
          return product
            ? {
                ...item,
                _id: `${item.productId}-${item.size}-${item.color}`, // unique key for UI
                product: {
                  _id: product._id,
                  name: product.name,
                  price: product.price,
                  discountPercent: product.discountPercent,
                  image: product.image,
                  category: product.category,
                  stock: product.stock,
                },
              }
            : null;
        })
        .filter((item) => item !== null);
    }
  }, [token, dbCartItems, localCart, allProducts]);

  // Add Item to Cart
  const addItem = async (productOrId, quantityOrSize = 1, size = 'M', color = 'Black', isSilent = false) => {
    let productId;
    let finalQty = 1;
    let finalSize = 'M';
    let finalColor = 'Black';
    let silent = isSilent;

    if (productOrId && typeof productOrId === 'object' && productOrId._id) {
      productId = productOrId._id;
      if (typeof quantityOrSize === 'string') {
        finalSize = quantityOrSize;
        finalQty = 1;
      } else {
        finalQty = typeof quantityOrSize === 'number' ? quantityOrSize : 1;
        finalSize = size;
        finalColor = color;
      }
    } else {
      productId = productOrId;
      if (typeof quantityOrSize === 'string') {
        finalSize = quantityOrSize;
        finalQty = 1;
      } else {
        finalQty = quantityOrSize;
        finalSize = size;
        finalColor = color;
      }
    }

    // Allow passing the silent flag as the last parameter in various configurations
    if (typeof arguments[arguments.length - 1] === 'boolean') {
      silent = arguments[arguments.length - 1];
    }

    // Check stock if product is pre-loaded
    if (allProducts) {
      const product = allProducts.find((p) => p._id === productId);
      if (product && product.stock === 0) {
        if (!silent) toast.error('This item is currently out of stock.');
        return false;
      }
    }

    if (token) {
      try {
        const res = await addToCartMutation({
          token,
          productId,
          quantity: finalQty,
          size: finalSize,
          color: finalColor,
        });
        if (res.error) {
          if (!silent) toast.error(res.error);
          return false;
        }
      } catch (err) {
        console.error(err);
        if (!silent) toast.error('Failed to add item to cart.');
        return false;
      }
    } else {
      setLocalCart((prev) => {
        const idx = prev.findIndex(
          (item) =>
            item.productId === productId && item.size === finalSize && item.color === finalColor
        );
        if (idx > -1) {
          const updated = [...prev];
          updated[idx].quantity += finalQty;
          return updated;
        } else {
          return [...prev, { productId, quantity: finalQty, size: finalSize, color: finalColor, createdAt: Date.now() }];
        }
      });
    }

    if (!silent) {
      toast.success('Added to cart!', {
        icon: '🛍️',
        style: { borderRadius: '12px', background: '#18181b', color: '#fff' },
      });
    }
    return true;
  };

  // Remove Item from Cart
  const removeItem = async (cartItemId, productId, size, color) => {
    if (token) {
      try {
        await removeFromCartMutation({ token, cartItemId });
      } catch (err) {
        console.error(err);
        toast.error('Failed to remove item from cart.');
      }
    } else {
      setLocalCart((prev) =>
        prev.filter(
          (item) =>
            !(item.productId === productId && item.size === size && item.color === color)
        )
      );
    }
    toast.success('Removed from cart', {
      style: { borderRadius: '12px', background: '#18181b', color: '#fff' },
    });
  };

  // Update Item Quantity
  const updateQty = async (cartItemId, newQty, productId, size, color) => {
    if (newQty < 1) return;

    // Check stock
    if (allProducts) {
      const product = allProducts.find((p) => p._id === (productId || cartItemId));
      if (product && newQty > product.stock) {
        toast.error(`Only ${product.stock} items left in stock.`);
        return;
      }
    }

    if (token) {
      try {
        await updateQuantityMutation({ token, cartItemId, quantity: newQty });
      } catch (err) {
        console.error(err);
        toast.error('Failed to update quantity.');
      }
    } else {
      setLocalCart((prev) => {
        const idx = prev.findIndex(
          (item) =>
            item.productId === productId && item.size === size && item.color === color
        );
        if (idx > -1) {
          const updated = [...prev];
          updated[idx].quantity = newQty;
          return updated;
        }
        return prev;
      });
    }
  };

  // Clear Entire Cart
  const clearAllCart = async () => {
    if (token) {
      try {
        await clearCartMutation({ token });
      } catch (err) {
        console.error(err);
        toast.error('Failed to clear cart.');
      }
    } else {
      setLocalCart([]);
    }
  };

  // Compute total item count in cart
  const cartCount = useMemo(() => {
    return cartItems.reduce((acc, item) => acc + item.quantity, 0);
  }, [cartItems]);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        isLoading: token ? dbCartItems === undefined : allProducts === undefined,
        addItem,
        addToCart: addItem,
        removeItem,
        updateQty,
        clearAllCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
