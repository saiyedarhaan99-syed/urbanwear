import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";

// Helper to authenticate user from token
async function getUserFromToken(ctx: any, token: string | undefined) {
  if (!token) return null;
  const user = await ctx.db
    .query("users")
    .withIndex("by_token", (q: any) => q.eq("token", token))
    .unique();

  if (!user) return null;
  if (user.tokenExpiry && Date.now() > user.tokenExpiry) {
    return null;
  }
  return user;
}

// Fetch all cart items for a user, joined with product details
export const getCartItems = query({
  args: { token: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const user = await getUserFromToken(ctx, args.token);
    if (!user) return [];

    const items = await ctx.db
      .query("cartItems")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(100);

    const cartWithProducts = [];
    for (const item of items) {
      const product = await ctx.db.get(item.productId);
      if (product) {
        cartWithProducts.push({
          ...item,
          product: {
            _id: product._id,
            name: product.name,
            price: product.price,
            discountPercent: product.discountPercent,
            image: product.image,
            category: product.category,
            stock: product.stock,
          },
        });
      }
    }
    return cartWithProducts;
  },
});

// Add a product to the cart
export const addToCart = mutation({
  args: {
    token: v.string(),
    productId: v.id("products"),
    quantity: v.number(),
    size: v.string(),
    color: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await getUserFromToken(ctx, args.token);
    if (!user) {
      return { success: false, error: "Unauthorized access" };
    }

    // Check if the item already exists in the cart for this user
    const existing = await ctx.db
      .query("cartItems")
      .withIndex("by_user_product_size_color", (q) =>
        q
          .eq("userId", user._id)
          .eq("productId", args.productId)
          .eq("size", args.size)
          .eq("color", args.color)
      )
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        quantity: existing.quantity + args.quantity,
      });
    } else {
      await ctx.db.insert("cartItems", {
        userId: user._id,
        productId: args.productId,
        quantity: args.quantity,
        size: args.size,
        color: args.color,
        createdAt: Date.now(),
      });
    }

    return { success: true };
  },
});

// Remove a specific item from the cart
export const removeFromCart = mutation({
  args: {
    token: v.string(),
    cartItemId: v.id("cartItems"),
  },
  handler: async (ctx, args) => {
    const user = await getUserFromToken(ctx, args.token);
    if (!user) {
      return { success: false, error: "Unauthorized access" };
    }

    const item = await ctx.db.get(args.cartItemId);
    if (!item || item.userId !== user._id) {
      return { success: false, error: "Item not found or unauthorized" };
    }

    await ctx.db.delete(args.cartItemId);
    return { success: true };
  },
});

// Update the quantity of a cart item
export const updateQuantity = mutation({
  args: {
    token: v.string(),
    cartItemId: v.id("cartItems"),
    quantity: v.number(),
  },
  handler: async (ctx, args) => {
    const user = await getUserFromToken(ctx, args.token);
    if (!user) {
      return { success: false, error: "Unauthorized access" };
    }

    const item = await ctx.db.get(args.cartItemId);
    if (!item || item.userId !== user._id) {
      return { success: false, error: "Item not found or unauthorized" };
    }

    await ctx.db.patch(args.cartItemId, {
      quantity: args.quantity,
    });

    return { success: true };
  },
});

// Clear all items in the user's cart
export const clearCart = mutation({
  args: {
    token: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await getUserFromToken(ctx, args.token);
    if (!user) {
      return { success: false, error: "Unauthorized access" };
    }

    const items = await ctx.db
      .query("cartItems")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .take(100);

    for (const item of items) {
      await ctx.db.delete(item._id);
    }

    return { success: true };
  },
});

// Bulk sync local storage guest cart items into the database
export const syncCart = mutation({
  args: {
    token: v.string(),
    items: v.array(
      v.object({
        productId: v.id("products"),
        quantity: v.number(),
        size: v.string(),
        color: v.string(),
      })
    ),
  },
  handler: async (ctx, args) => {
    const user = await getUserFromToken(ctx, args.token);
    if (!user) {
      return { success: false, error: "Unauthorized access" };
    }

    for (const item of args.items) {
      const existing = await ctx.db
        .query("cartItems")
        .withIndex("by_user_product_size_color", (q) =>
          q
            .eq("userId", user._id)
            .eq("productId", item.productId)
            .eq("size", item.size)
            .eq("color", item.color)
        )
        .unique();

      if (existing) {
        await ctx.db.patch(existing._id, {
          quantity: existing.quantity + item.quantity,
        });
      } else {
        await ctx.db.insert("cartItems", {
          userId: user._id,
          productId: item.productId,
          quantity: item.quantity,
          size: item.size,
          color: item.color,
          createdAt: Date.now(),
        });
      }
    }

    return { success: true };
  },
});
