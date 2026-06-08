import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Secure password hashing using Web Crypto API (supported natively in Convex's V8 runtime)
async function hashPassword(password: string, salt: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + salt);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Generate random session token
function generateSessionToken(): string {
  const arr = new Uint8Array(24);
  crypto.getRandomValues(arr);
  // Base36 representation of random bytes
  return Array.from(arr)
    .map(b => b.toString(36).padStart(2, '0'))
    .join('');
}

// Register new user
export const createUser = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    phone: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    // 1. Check if user already exists
    const existing = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .unique();

    if (existing) {
      return { success: false, error: "An account with this email already exists." };
    }

    // 2. Generate random salt and hash password
    const saltArr = new Uint8Array(16);
    crypto.getRandomValues(saltArr);
    const salt = Array.from(saltArr).map(b => b.toString(16).padStart(2, '0')).join('');
    const passwordHash = await hashPassword(args.password, salt);

    // 3. Generate session token (valid for 7 days initially)
    const token = generateSessionToken();
    const expiry = Date.now() + 7 * 24 * 60 * 60 * 1000;

    // 4. Create user
    const userId = await ctx.db.insert("users", {
      name: args.name,
      email: args.email.toLowerCase().trim(),
      phone: args.phone,
      passwordHash,
      salt,
      role: "customer", // default role
      token,
      tokenExpiry: expiry,
    });

    const user = await ctx.db.get(userId);

    return {
      success: true,
      token,
      user: user ? {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
        address: user.address,
      } : null
    };
  },
});

// Login existing user
export const loginUser = mutation({
  args: {
    email: v.string(),
    password: v.string(),
    rememberMe: v.boolean(),
  },
  handler: async (ctx, args) => {
    // 1. Find user by email
    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email.toLowerCase().trim()))
      .unique();

    if (!user) {
      return { success: false, error: "Invalid email or password." };
    }

    // 2. Verify password
    const loginHash = await hashPassword(args.password, user.salt);
    if (loginHash !== user.passwordHash) {
      return { success: false, error: "Invalid email or password." };
    }

    // 3. Generate new session token (30 days if rememberMe, otherwise 1 day)
    const token = generateSessionToken();
    const duration = args.rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
    const expiry = Date.now() + duration;

    // 4. Update session token
    await ctx.db.patch(user._id, {
      token,
      tokenExpiry: expiry,
    });

    return {
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
        address: user.address,
      }
    };
  },
});

// Resolve current user from session token
export const getCurrentUser = query({
  args: { token: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (!args.token) return null;

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .unique();

    if (!user) return null;

    // Verify expiry
    if (user.tokenExpiry && Date.now() > user.tokenExpiry) {
      return null;
    }

    return {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatar: user.avatar,
      address: user.address,
    };
  },
});

// Logout user
export const logoutUser = mutation({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .unique();

    if (user) {
      await ctx.db.patch(user._id, {
        token: undefined,
        tokenExpiry: undefined,
      });
    }

    return { success: true };
  },
});

// Update profile details
export const updateProfile = mutation({
  args: {
    token: v.string(),
    name: v.string(),
    phone: v.string(),
    address: v.optional(v.string()),
    avatar: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .unique();

    if (!user) {
      return { success: false, error: "Unauthorized access." };
    }

    await ctx.db.patch(user._id, {
      name: args.name,
      phone: args.phone,
      address: args.address,
      avatar: args.avatar,
    });

    const updatedUser = await ctx.db.get(user._id);

    return {
      success: true,
      user: updatedUser ? {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        role: updatedUser.role,
        avatar: updatedUser.avatar,
        address: updatedUser.address,
      } : null
    };
  },
});

// Change password
export const changePassword = mutation({
  args: {
    token: v.string(),
    oldPassword: v.string(),
    newPassword: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .unique();

    if (!user) {
      return { success: false, error: "Unauthorized access." };
    }

    // Verify old password
    const oldHash = await hashPassword(args.oldPassword, user.salt);
    if (oldHash !== user.passwordHash) {
      return { success: false, error: "Incorrect current password." };
    }

    // Generate new salt and hash new password
    const saltArr = new Uint8Array(16);
    crypto.getRandomValues(saltArr);
    const salt = Array.from(saltArr).map(b => b.toString(16).padStart(2, '0')).join('');
    const passwordHash = await hashPassword(args.newPassword, salt);

    await ctx.db.patch(user._id, {
      passwordHash,
      salt,
    });

    return { success: true };
  },
});

// Reset password (simulated forgot password recovery)
export const resetPassword = mutation({
  args: {
    email: v.string(),
    newPassword: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email.toLowerCase().trim()))
      .unique();

    if (!user) {
      return { success: false, error: "No account found with this email." };
    }

    // Generate new salt and hash
    const saltArr = new Uint8Array(16);
    crypto.getRandomValues(saltArr);
    const salt = Array.from(saltArr).map(b => b.toString(16).padStart(2, '0')).join('');
    const passwordHash = await hashPassword(args.newPassword, salt);

    await ctx.db.patch(user._id, {
      passwordHash,
      salt,
      // Invalidate current tokens
      token: undefined,
      tokenExpiry: undefined,
    });

    return { success: true };
  },
});
