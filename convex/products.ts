import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { paginationOptsValidator } from "convex/server";

// Get all products (limit to 100 to avoid unbounded fetches and follow performance guidelines)
export const getAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("products").order("desc").take(100);
  },
});

// Paginated query for dynamic loading, supports optional category filtering
export const getPaginated = query({
  args: {
    paginationOpts: paginationOptsValidator,
    category: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const q = ctx.db.query("products");
    const category = args.category;
    if (category && category !== "All") {
      return await q
        .withIndex("by_category", (dbQ) => dbQ.eq("category", category))
        .paginate(args.paginationOpts);
    }
    return await q.order("desc").paginate(args.paginationOpts);
  },
});

// Seed mock products in Indian Rupees (₹)
export const seed = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("products").collect();
    for (const doc of existing) {
      await ctx.db.delete(doc._id);
    }

    const mockProducts = [
      {
        name: "Noir Tailored Jacket",
        description: "Elevate your evening look with this slim-fit tailored jacket. Features premium satin lapels, structured shoulders, and an interior breast pocket.",
        price: 2999,
        category: "Jackets",
        image: "https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=900&q=80",
        discountPercent: 25,
        rating: 4.8,
        stock: 8,
        isBestSeller: true,
      },
      {
        name: "Silk Essence Dress Shirt",
        description: "A regular-fit dress shirt made of soft, breathable cotton-silk blend. Wrinkle-resistant finish for long-lasting crispness.",
        price: 1899,
        category: "Shirts",
        image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80",
        discountPercent: 20,
        rating: 4.9,
        stock: 15,
        isBestSeller: true,
      },
      {
        name: "Premium Linen Shirt",
        description: "Perfect for warm weather, this linen shirt is crafted from 100% Belgian flax. Classic collar, chest pocket, and mother-of-pearl buttons.",
        price: 1299,
        category: "Shirts",
        image: "https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=900&q=80",
        discountPercent: 10,
        rating: 4.4,
        stock: 12,
        isBestSeller: false,
      },
      {
        name: "Monochrome Heavyweight Tee",
        description: "An oversized, ultra-soft heavyweight organic cotton T-shirt. Finished with double-needle stitching and a mock-neck collar.",
        price: 799,
        category: "T-Shirts",
        image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=900&q=80",
        discountPercent: 15,
        rating: 4.6,
        stock: 30,
        isBestSeller: false,
      },
      {
        name: "Classic Crewneck Tee",
        description: "A wardrobe staple made from long-staple Pima cotton. Breathable, durable, and retains shape after multiple washes.",
        price: 499,
        category: "T-Shirts",
        image: "https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=900&q=80",
        discountPercent: 0,
        rating: 4.5,
        stock: 50,
        isBestSeller: false,
      },
      {
        name: "Luxe Leather Bomber Jacket",
        description: "An iconic silhouette made from top-grain lambskin leather. Detailed with ribbed-knit trim, heavy metal zippers, and satin lining.",
        price: 3499,
        category: "Jackets",
        image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80",
        discountPercent: 40,
        rating: 4.9,
        stock: 4,
        isBestSeller: true,
      },
      {
        name: "Essential Tote Bag",
        description: "Spacious enough for all your work and travel essentials. Features full-grain leather straps, water-resistant canvas base, and padded laptop sleeve.",
        price: 899,
        category: "Accessories",
        image: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=80",
        discountPercent: 10,
        rating: 4.5,
        stock: 25,
        isBestSeller: false,
      },
      {
        name: "Urban Oversized Hoodie",
        description: "Cozy up in style. Features 450 GSM French Terry cotton, drop-shoulder stitching, a double-layered hood, and a spacious kangaroo pocket.",
        price: 1899,
        category: "Hoodies",
        image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80",
        discountPercent: 15,
        rating: 4.7,
        stock: 20,
        isBestSeller: true,
      },
      {
        name: "Minimalist Zip Hoodie",
        description: "A sleek zip-up hoodie made from a soft modal-cotton blend. Tailored fit with hidden side pockets and matte black hardware.",
        price: 1599,
        category: "Hoodies",
        image: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=900&q=80",
        discountPercent: 5,
        rating: 4.3,
        stock: 18,
        isBestSeller: false,
      },
      {
        name: "Leather Minimalist Wallet",
        description: "A slim bifold wallet made of vegetable-tanned leather. Holds up to 8 cards and folded bills with RFID blocking protection.",
        price: 599,
        category: "Accessories",
        image: "https://images.unsplash.com/photo-1627124765135-565300f2e65f?auto=format&fit=crop&w=900&q=80",
        discountPercent: 0,
        rating: 4.8,
        stock: 40,
        isBestSeller: false,
      },
      {
        name: "Polar Fleece Outdoor Jacket",
        description: "Stay warm in sub-zero weather. High-pile polar fleece jacket with nylon overlays, zippered chest pockets, and elastic windguard cuffs.",
        price: 2499,
        category: "Jackets",
        image: "https://images.unsplash.com/photo-1611312449412-6cefac5dc3e4?auto=format&fit=crop&w=900&q=80",
        discountPercent: 20,
        rating: 4.6,
        stock: 9,
        isBestSeller: false,
      },
      {
        name: "Classic Knit Beanie",
        description: "Crafted from 100% soft-spun acrylic yarn. Features a wide fold-up cuff and a vintage brand patch. Stretchable, one-size fits all.",
        price: 349,
        category: "Accessories",
        image: "https://images.unsplash.com/photo-1576871337622-98d48d4aa53e?auto=format&fit=crop&w=900&q=80",
        discountPercent: 0,
        rating: 4.2,
        stock: 60,
        isBestSeller: false,
      },
      {
        name: "Oversized Fleece Hoodie",
        description: "Crafted from heavyweight organic cotton fleece. Features a drop-shoulder design, cozy double-lined hood, and a relaxed, slouchy silhouette.",
        price: 2199,
        category: "Women's Hoodies",
        image: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=900&q=80",
        discountPercent: 10,
        rating: 4.8,
        stock: 12,
        isBestSeller: true,
      },
      {
        name: "Cropped Utility Jacket",
        description: "A modern take on the classic work jacket. Features a cropped hem, oversized cargo pockets, adjustable button cuffs, and premium metal hardware.",
        price: 2799,
        category: "Women's Jackets",
        image: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=900&q=80",
        discountPercent: 15,
        rating: 4.7,
        stock: 8,
        isBestSeller: false,
      },
      {
        name: "Minimalist Boxy Tee",
        description: "An everyday boxy cut tee made from structured mid-weight cotton. Relaxed fit through the body with clean, finished seams.",
        price: 999,
        category: "Women's T-Shirts",
        image: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=900&q=80",
        discountPercent: 5,
        rating: 4.6,
        stock: 25,
        isBestSeller: false,
      }
    ];

    for (const p of mockProducts) {
      await ctx.db.insert("products", p);
    }

    return { message: "Seeding complete!", count: mockProducts.length };
  },
});

// Fetch product details by ID
export const getById = query({
  args: { id: v.string() },
  handler: async (ctx, args) => {
    const productId = ctx.db.normalizeId("products", args.id);
    if (!productId) return null;
    return await ctx.db.get(productId);
  },
});

// Fetch related products in the same category
export const getRelated = query({
  args: {
    category: v.string(),
    limit: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("products")
      .withIndex("by_category", (q) => q.eq("category", args.category))
      .take(args.limit);
  },
});

