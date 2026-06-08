import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../utils/format';
import ProductImage from '../components/ProductImage';
import { Toaster, toast } from 'react-hot-toast';

// Icons
import {
  FiShoppingBag,
  FiUser,
  FiHeart,
  FiTrash2,
  FiPlus,
  FiMinus,
  FiTag,
  FiArrowRight,
  FiArrowLeft,
  FiX,
  FiCheckCircle,
} from 'react-icons/fi';
import {
  AiOutlineFacebook,
  AiOutlineTwitter,
  AiOutlineInstagram,
  AiOutlineYoutube,
} from 'react-icons/ai';

// Reusable styles
import styles from '../App.module.css';
import Navbar from '../components/Navbar';

export default function Cart() {
  const { cartItems, cartCount, isLoading, updateQty, removeItem, clearAllCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Coupon states
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null); // { code, discountPercent, discountFlat }
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  // Available coupons
  const VALID_COUPONS = {
    URBAN10: { code: 'URBAN10', discountPercent: 10, discountFlat: 0 },
    WELCOME20: { code: 'WELCOME20', discountPercent: 20, discountFlat: 0 },
    FREE500: { code: 'FREE500', discountPercent: 0, discountFlat: 500, minSubtotal: 2000 },
  };

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const cleanCode = couponCode.trim().toUpperCase();

    if (!cleanCode) return;

    if (appliedCoupon) {
      toast.error('A coupon is already applied. Remove it first.', {
        style: { borderRadius: '12px', background: '#18181b', color: '#fff' },
      });
      return;
    }

    const coupon = VALID_COUPONS[cleanCode];
    if (coupon) {
      // Validate subtotal requirements if any
      if (coupon.minSubtotal && subtotal < coupon.minSubtotal) {
        toast.error(`Minimum subtotal of ${formatPrice(coupon.minSubtotal)} required for this coupon.`, {
          style: { borderRadius: '12px', background: '#18181b', color: '#fff' },
        });
        return;
      }

      setAppliedCoupon(coupon);
      setCouponCode('');
      toast.success(`Coupon "${cleanCode}" applied successfully!`, {
        icon: '🏷️',
        style: { borderRadius: '12px', background: '#18181b', color: '#fff' },
      });
    } else {
      toast.error('Invalid coupon code.', {
        style: { borderRadius: '12px', background: '#18181b', color: '#fff' },
      });
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    toast.success('Coupon removed.', {
      style: { borderRadius: '12px', background: '#18181b', color: '#fff' },
    });
  };

  // Calculations
  const subtotal = cartItems.reduce((acc, item) => {
    const finalPrice = Math.round(item.product.price * (1 - item.product.discountPercent / 100));
    return acc + finalPrice * item.quantity;
  }, 0);

  const discount = (() => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.discountPercent > 0) {
      return Math.round(subtotal * (appliedCoupon.discountPercent / 100));
    }
    if (appliedCoupon.discountFlat > 0) {
      return Math.min(appliedCoupon.discountFlat, subtotal);
    }
    return 0;
  })();

  const shipping = subtotal > 0 && subtotal - discount >= 999 ? 0 : 99;
  const gst = Math.round((subtotal - discount) * 0.18);
  const grandTotal = subtotal > 0 ? subtotal - discount + shipping + gst : 0;

  const handleCheckout = () => {
    navigate('/checkout');
  };

  return (
    <div className={`${styles.pageShell} bg-zinc-50/50 min-h-screen flex flex-col font-sans`}>
      <Toaster position="top-right" reverseOrder={false} />

      {/* Header */}
      <Navbar />

      {/* Breadcrumbs */}
      <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 py-4 mt-2">
        <Link to="/" className="hover:text-black">Home</Link>
        <span>/</span>
        <span className="text-zinc-800">Shopping Cart</span>
      </div>

      <h1 className="text-3xl font-black text-zinc-900 leading-tight mb-8">Shopping Cart</h1>

      {isLoading ? (
        <CartSkeleton />
      ) : cartItems.length === 0 ? (
        <EmptyCartState />
      ) : (
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Cart Items List */}
          <section className="lg:col-span-8 flex flex-col gap-4">
            <div className="bg-white border border-zinc-200 rounded-3xl p-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-zinc-100 pb-4 mb-4">
                <span className="font-bold text-zinc-900">{cartCount} Items in Cart</span>
                <button
                  onClick={clearAllCart}
                  className="text-xs text-rose-500 hover:text-rose-600 font-bold transition-colors"
                >
                  Clear All
                </button>
              </div>

              <div className="flex flex-col gap-6">
                <AnimatePresence initial={false}>
                  {cartItems.map((item) => {
                    const finalPrice = Math.round(
                      item.product.price * (1 - item.product.discountPercent / 100)
                    );
                    return (
                      <motion.div
                        key={item._id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -100 }}
                        transition={{ duration: 0.3 }}
                        className="flex flex-col sm:flex-row gap-4 sm:items-center justify-between pb-6 border-b border-zinc-100 last:border-0 last:pb-0"
                      >
                        {/* Image & Product Info */}
                        <div className="flex items-center gap-4">
                          <div className="w-20 h-20 bg-zinc-50 border rounded-2xl overflow-hidden shrink-0">
                            <ProductImage
                              src={item.product.image}
                              alt={item.product.name}
                              category={item.product.category}
                            />
                          </div>
                          <div className="flex flex-col">
                            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                              {item.product.category}
                            </span>
                            <h3 className="text-sm font-bold text-zinc-900 line-clamp-1">
                              {item.product.name}
                            </h3>
                            <div className="flex flex-wrap items-center gap-2 mt-1.5">
                              <span className="text-[11px] font-bold bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-md">
                                Size: {item.size}
                              </span>
                              <span className="text-[11px] font-bold bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-md flex items-center gap-1">
                                Color: {item.color}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Quantity controls & Pricing */}
                        <div className="flex items-center justify-between sm:justify-start gap-6">
                          {/* Qty Selector */}
                          <div className="flex items-center bg-zinc-50 border border-zinc-200/80 rounded-xl p-0.5 w-24 justify-between">
                            <button
                              onClick={() =>
                                updateQty(
                                  item._id,
                                  item.quantity - 1,
                                  item.productId,
                                  item.size,
                                  item.color
                                )
                              }
                              disabled={item.quantity <= 1}
                              className="w-6 h-6 flex items-center justify-center text-zinc-500 hover:text-black disabled:opacity-30 disabled:cursor-not-allowed rounded-lg"
                            >
                              <FiMinus className="w-3 h-3" />
                            </button>
                            <span className="font-bold text-xs text-zinc-800">{item.quantity}</span>
                            <button
                              onClick={() =>
                                updateQty(
                                  item._id,
                                  item.quantity + 1,
                                  item.productId,
                                  item.size,
                                  item.color
                                )
                              }
                              className="w-6 h-6 flex items-center justify-center text-zinc-500 hover:text-black rounded-lg"
                            >
                              <FiPlus className="w-3 h-3" />
                            </button>
                          </div>

                          {/* Pricing */}
                          <div className="flex flex-col items-end min-w-[70px]">
                            <span className="text-sm font-extrabold text-zinc-900">
                              {formatPrice(finalPrice * item.quantity)}
                            </span>
                            {item.quantity > 1 && (
                              <span className="text-[10px] text-zinc-400 font-medium">
                                {formatPrice(finalPrice)} each
                              </span>
                            )}
                          </div>

                          {/* Remove button */}
                          <button
                            onClick={() =>
                              removeItem(item._id, item.productId, item.size, item.color)
                            }
                            className="p-2 bg-zinc-50 hover:bg-rose-50 hover:text-rose-500 rounded-xl border border-zinc-100 text-zinc-400 transition-colors"
                            title="Remove item"
                          >
                            <FiTrash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>

            {/* Back to Catalog button */}
            <Link
              to="/products"
              className="inline-flex items-center gap-2 text-xs font-bold text-zinc-600 hover:text-black transition-colors self-start mt-2"
            >
              <FiArrowLeft className="w-4 h-4" />
              <span>Continue Shopping</span>
            </Link>
          </section>

          {/* Right Column: Cart Summary */}
          <section className="lg:col-span-4 flex flex-col gap-6 sticky top-24">
            {/* Promo Coupon Form */}
            <div className="bg-white border border-zinc-200 rounded-3xl p-6 shadow-sm">
              <h3 className="font-bold text-zinc-900 text-sm mb-3.5 flex items-center gap-1.5">
                <FiTag className="text-zinc-500" />
                <span>Apply Promo Code</span>
              </h3>
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Code (e.g. URBAN10)"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="flex-grow bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 py-2.5 text-xs text-zinc-800 focus:border-black focus:bg-white outline-none transition-all font-medium uppercase"
                />
                <button
                  type="submit"
                  className="bg-black hover:bg-zinc-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm cursor-pointer active:scale-95 transition-all"
                >
                  Apply
                </button>
              </form>

              {appliedCoupon && (
                <div className="mt-3 flex items-center justify-between bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2 text-xs text-emerald-800 font-semibold">
                  <span>Coupon Applied: {appliedCoupon.code}</span>
                  <button
                    onClick={handleRemoveCoupon}
                    className="p-1 hover:bg-emerald-100 rounded-full text-emerald-600"
                    title="Remove coupon"
                  >
                    <FiX className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Summary Details */}
            <div className="bg-white border border-zinc-200 rounded-3xl p-6 shadow-sm flex flex-col gap-4">
              <h3 className="font-bold text-zinc-900 text-sm border-b border-zinc-100 pb-3.5">
                Order Summary
              </h3>

              <div className="flex flex-col gap-3.5 text-xs text-zinc-500 font-medium">
                <div className="flex justify-between">
                  <span>Bag Subtotal</span>
                  <span className="text-zinc-800 font-bold">{formatPrice(subtotal)}</span>
                </div>

                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Coupon Discount</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>GST (18%)</span>
                  <span className="text-zinc-800 font-bold">{formatPrice(gst)}</span>
                </div>

                <div className="flex justify-between">
                  <span>Shipping & Handling</span>
                  <span className="text-zinc-800 font-bold">
                    {shipping === 0 ? (
                      <span className="text-emerald-600 font-extrabold uppercase">Free</span>
                    ) : (
                      formatPrice(shipping)
                    )}
                  </span>
                </div>

                {shipping > 0 && (
                  <div className="text-[10px] text-zinc-400 font-semibold leading-normal bg-zinc-50 p-2.5 rounded-xl border border-zinc-100">
                    💡 Add <strong>{formatPrice(999 - (subtotal - discount))}</strong> more to get Free Shipping!
                  </div>
                )}
              </div>

              <div className="border-t border-zinc-100 pt-3.5 mt-2.5 flex items-baseline justify-between">
                <span className="text-sm font-extrabold text-zinc-900">Grand Total</span>
                <span className="text-xl font-black text-zinc-900">{formatPrice(grandTotal)}</span>
              </div>

              {/* Secure checkout button */}
              <button
                onClick={handleCheckout}
                disabled={isSubmittingOrder}
                className="w-full bg-black hover:bg-zinc-800 text-white font-bold text-xs py-4 rounded-2xl shadow-md cursor-pointer hover:shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2 mt-4"
              >
                {isSubmittingOrder ? (
                  <span>Processing...</span>
                ) : (
                  <>
                    <span>Proceed to Checkout</span>
                    <FiArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </section>
        </main>
      )}

      {/* Footer */}
      <footer className={`${styles.footer} border-t border-zinc-200/80 mt-auto`}>
        <div className={styles.footerTop}>
          <div>
            <h2 className="font-extrabold text-zinc-955">UrbanWear</h2>
            <p className="text-zinc-500">Luxury fashion for modern wardrobes, curated for every season.</p>
          </div>
          <div className={styles.footerLinks}>
            <div>
              <h3 className="font-bold text-zinc-900 text-sm">Quick links</h3>
              <Link to="/products" className="text-zinc-500 hover:text-black">Products</Link>
              <Link to="/products?category=men" className="text-zinc-500 hover:text-black">Men</Link>
              <Link to="/products?category=women" className="text-zinc-500 hover:text-black">Women</Link>
            </div>
            <div>
              <h3 className="font-bold text-zinc-900 text-sm">Categories</h3>
              <Link to="/products?category=jackets" className="text-zinc-500 hover:text-black">Jackets</Link>
              <Link to="/products?category=accessories" className="text-zinc-500 hover:text-black">Accessories</Link>
              <Link to="/products?category=new" className="text-zinc-500 hover:text-black">New Arrivals</Link>
            </div>
            <div>
              <h3 className="font-bold text-zinc-900 text-sm">Contact</h3>
              <p className="text-zinc-500">hello@urbanwear.com</p>
              <p className="text-zinc-500">+1 800 326 467</p>
            </div>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <p className="text-xs text-zinc-400">© 2026 UrbanWear. All rights reserved.</p>
          <div className={styles.socialIcons}>
            <AiOutlineFacebook className="w-5 h-5 text-zinc-700 hover:text-black cursor-pointer" />
            <AiOutlineTwitter className="w-5 h-5 text-zinc-700 hover:text-black cursor-pointer" />
            <AiOutlineInstagram className="w-5 h-5 text-zinc-700 hover:text-black cursor-pointer" />
            <AiOutlineYoutube className="w-5 h-5 text-zinc-700 hover:text-black cursor-pointer" />
          </div>
        </div>
      </footer>
    </div>
  );
}

// Empty Cart State
function EmptyCartState() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center justify-center text-center py-16 px-4 bg-white border border-zinc-200 rounded-3xl shadow-sm max-w-xl mx-auto my-8"
    >
      <div className="w-20 h-20 rounded-full bg-zinc-50 border flex items-center justify-center text-zinc-400 mb-6 relative">
        <FiShoppingBag className="w-8 h-8" />
        <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-zinc-200 border-2 border-white flex items-center justify-center text-[10px] font-bold text-zinc-500">
          0
        </div>
      </div>
      <h2 className="text-xl font-extrabold text-zinc-900 mb-2">Your cart is empty</h2>
      <p className="text-sm text-zinc-500 max-w-sm mb-8 leading-relaxed">
        Looks like you haven't added anything to your cart yet. Explore our curated collections to find your perfect styles.
      </p>
      <Link
        to="/products"
        className="inline-flex items-center gap-2 bg-black hover:bg-zinc-800 text-white font-bold text-xs py-3.5 px-8 rounded-xl shadow-md cursor-pointer transition-all active:scale-95"
      >
        <FiShoppingBag />
        <span>Continue Shopping</span>
      </Link>
    </motion.div>
  );
}

// Skeleton Loader
function CartSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-pulse">
      <div className="lg:col-span-8 flex flex-col gap-4">
        <div className="bg-white border border-zinc-200 rounded-3xl p-6 shadow-sm min-h-[300px]">
          <div className="h-6 w-36 bg-zinc-200 rounded mb-6" />
          <div className="flex flex-col gap-6">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="flex gap-4 border-b border-zinc-100 pb-6 last:border-0">
                <div className="w-20 h-20 bg-zinc-200 rounded-2xl shrink-0" />
                <div className="flex-grow flex flex-col gap-2.5">
                  <div className="h-4 w-1/4 bg-zinc-200 rounded" />
                  <div className="h-4 w-1/2 bg-zinc-200 rounded" />
                  <div className="h-3 w-20 bg-zinc-200 rounded mt-1" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="lg:col-span-4 flex flex-col gap-6">
        <div className="bg-zinc-200 h-24 rounded-3xl" />
        <div className="bg-zinc-200 h-64 rounded-3xl" />
      </div>
    </div>
  );
}
