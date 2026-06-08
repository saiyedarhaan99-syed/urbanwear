import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  products: defineTable({
    name: v.string(),
    description: v.string(),
    price: v.number(),
    category: v.string(), // e.g. "T-Shirts", "Shirts", "Jackets", "Hoodies", "Accessories"
    image: v.string(),
    discountPercent: v.number(), // e.g. 15 for 15%
    rating: v.number(), // e.g. 4.8
    stock: v.number(), // e.g. 10
    isBestSeller: v.boolean(),
  })
  .index("by_category", ["category"])
  .index("by_price", ["price"]),

  cartItems: defineTable({
    userId: v.id("users"),
    productId: v.id("products"),
    quantity: v.number(),
    size: v.string(),
    color: v.string(),
    createdAt: v.number(),
  })
  .index("by_userId", ["userId"])
  .index("by_user_product_size_color", ["userId", "productId", "size", "color"]),

  users: defineTable({
    name: v.string(),
    email: v.string(),
    phone: v.string(),
    passwordHash: v.string(),
    salt: v.string(),
    role: v.string(), // "customer", "admin"
    avatar: v.optional(v.string()),
    address: v.optional(v.string()),
    token: v.optional(v.string()), // session token
    tokenExpiry: v.optional(v.number()), // session expiry timestamp
  })
  .index("by_email", ["email"])
  .index("by_token", ["token"]),
});
