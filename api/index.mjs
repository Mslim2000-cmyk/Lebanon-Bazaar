import { createRequire } from 'module'; const require = createRequire(import.meta.url);
var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// server/vercel.ts
import "dotenv/config";

// server/app.ts
import express from "express";
import fs2 from "fs";
import path2 from "path";
import { and as and5, eq as eq6, isNull as isNull4, sql as sql5 } from "drizzle-orm";
import { migrate } from "drizzle-orm/node-postgres/migrator";

// server/db.ts
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";

// shared/schema.ts
var schema_exports = {};
__export(schema_exports, {
  adminActions: () => adminActions,
  categories: () => categories,
  categoriesRelations: () => categoriesRelations,
  createOrderSchema: () => createOrderSchema,
  createProductSchema: () => createProductSchema,
  insertCategorySchema: () => insertCategorySchema,
  insertOrderItemSchema: () => insertOrderItemSchema,
  insertOrderSchema: () => insertOrderSchema,
  insertProductSchema: () => insertProductSchema,
  insertSellerSchema: () => insertSellerSchema,
  orderItems: () => orderItems,
  orderItemsRelations: () => orderItemsRelations,
  orderStatusEnum: () => orderStatusEnum,
  orders: () => orders,
  ordersRelations: () => ordersRelations,
  paymentMethodEnum: () => paymentMethodEnum,
  paymentStatusEnum: () => paymentStatusEnum,
  products: () => products,
  productsRelations: () => productsRelations,
  roles: () => roles,
  rolesRelations: () => rolesRelations,
  sellerApplicationSchema: () => sellerApplicationSchema,
  sellerBalances: () => sellerBalances,
  sellerBalancesRelations: () => sellerBalancesRelations,
  sellerStatusEnum: () => sellerStatusEnum,
  sellers: () => sellers,
  sellersRelations: () => sellersRelations,
  updateProductSchema: () => updateProductSchema,
  userRoles: () => userRoles,
  userRolesRelations: () => userRolesRelations,
  users: () => users
});
import { sql as sql2, relations } from "drizzle-orm";
import { pgTable as pgTable2, text as text2, varchar as varchar2, integer, decimal, boolean as boolean2, timestamp as timestamp2, pgEnum, jsonb, uniqueIndex, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// shared/models/auth.ts
import { sql } from "drizzle-orm";
import { boolean, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";
var users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique().notNull(),
  passwordHash: text("password_hash"),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// shared/schema.ts
var sellerStatusEnum = pgEnum("seller_status", ["pending", "approved", "rejected", "suspended"]);
var orderStatusEnum = pgEnum("order_status", ["pending", "confirmed", "shipped", "delivered", "cancelled"]);
var paymentMethodEnum = pgEnum("payment_method", ["cod"]);
var paymentStatusEnum = pgEnum("payment_status", ["pending", "collected", "failed", "refunded"]);
var roles = pgTable2("roles", {
  id: varchar2("id").primaryKey().default(sql2`gen_random_uuid()`),
  name: text2("name").notNull().unique(),
  description: text2("description"),
  createdAt: timestamp2("created_at").defaultNow()
});
var userRoles = pgTable2("user_roles", {
  userId: varchar2("user_id").notNull(),
  roleId: varchar2("role_id").notNull().references(() => roles.id)
}, (table) => [
  uniqueIndex("user_roles_user_role_idx").on(table.userId, table.roleId),
  index("user_roles_user_id_idx").on(table.userId),
  index("user_roles_role_id_idx").on(table.roleId)
]);
var adminActions = pgTable2("admin_actions", {
  id: varchar2("id").primaryKey().default(sql2`gen_random_uuid()`),
  adminUserId: varchar2("admin_user_id").notNull(),
  action: text2("action").notNull(),
  targetType: text2("target_type").notNull(),
  targetId: varchar2("target_id").notNull(),
  metadata: jsonb("metadata"),
  createdAt: timestamp2("created_at").defaultNow()
});
var categories = pgTable2("categories", {
  id: varchar2("id").primaryKey().default(sql2`gen_random_uuid()`),
  name: text2("name").notNull(),
  nameAr: text2("name_ar").notNull(),
  slug: text2("slug").notNull().unique(),
  description: text2("description"),
  icon: text2("icon")
});
var sellers = pgTable2("sellers", {
  id: varchar2("id").primaryKey().default(sql2`gen_random_uuid()`),
  ownerUserId: varchar2("user_id").notNull(),
  businessName: text2("business_name").notNull(),
  businessNameAr: text2("business_name_ar"),
  bio: text2("bio"),
  phone: text2("phone").notNull(),
  location: text2("location").notNull(),
  deliveryAreas: text2("delivery_areas").array(),
  profileImage: text2("profile_image"),
  coverImage: text2("cover_image"),
  status: sellerStatusEnum("status").default("pending").notNull(),
  commissionRate: decimal("commission_rate", { precision: 5, scale: 4 }).default("0.1000").notNull(),
  appliedAt: timestamp2("applied_at").defaultNow(),
  reviewedAt: timestamp2("reviewed_at"),
  reviewedBy: varchar2("reviewed_by"),
  rejectionReason: text2("rejection_reason"),
  createdAt: timestamp2("created_at").defaultNow(),
  updatedAt: timestamp2("updated_at").defaultNow(),
  deletedAt: timestamp2("deleted_at")
}, (table) => [
  index("sellers_status_idx").on(table.status)
]);
var products = pgTable2("products", {
  id: varchar2("id").primaryKey().default(sql2`gen_random_uuid()`),
  sellerId: varchar2("seller_id").notNull().references(() => sellers.id),
  categoryId: varchar2("category_id").notNull().references(() => categories.id),
  name: text2("name").notNull(),
  nameAr: text2("name_ar"),
  description: text2("description").notNull(),
  descriptionAr: text2("description_ar"),
  priceUsd: decimal("price_usd", { precision: 10, scale: 2 }).notNull(),
  images: text2("images").array().notNull(),
  isAvailable: boolean2("is_available").default(true).notNull(),
  isFeatured: boolean2("is_featured").default(false).notNull(),
  createdAt: timestamp2("created_at").defaultNow(),
  updatedAt: timestamp2("updated_at").defaultNow(),
  deletedAt: timestamp2("deleted_at")
}, (table) => [
  index("products_seller_id_idx").on(table.sellerId)
]);
var orders = pgTable2("orders", {
  id: varchar2("id").primaryKey().default(sql2`gen_random_uuid()`),
  orderNumber: text2("order_number").notNull().unique(),
  sellerId: varchar2("seller_id").notNull().references(() => sellers.id),
  buyerUserId: varchar2("buyer_user_id"),
  buyerName: text2("buyer_name").notNull(),
  buyerPhone: text2("buyer_phone").notNull(),
  buyerEmail: text2("buyer_email"),
  deliveryAddress: text2("delivery_address").notNull(),
  deliveryNotes: text2("delivery_notes"),
  status: orderStatusEnum("status").default("pending").notNull(),
  paymentMethod: paymentMethodEnum("payment_method").default("cod").notNull(),
  paymentStatus: paymentStatusEnum("payment_status").default("pending").notNull(),
  subtotalUsd: decimal("subtotal_usd", { precision: 10, scale: 2 }).notNull(),
  commissionUsd: decimal("commission_usd", { precision: 10, scale: 2 }).notNull(),
  sellerNetUsd: decimal("seller_net_usd", { precision: 10, scale: 2 }).notNull(),
  totalUsd: decimal("total_usd", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp2("created_at").defaultNow(),
  updatedAt: timestamp2("updated_at").defaultNow(),
  deletedAt: timestamp2("deleted_at")
}, (table) => [
  index("orders_seller_id_idx").on(table.sellerId),
  index("orders_buyer_user_id_idx").on(table.buyerUserId)
]);
var sellerBalances = pgTable2("seller_balances", {
  sellerId: varchar2("seller_id").primaryKey().references(() => sellers.id, { onDelete: "cascade" }),
  pendingUsd: decimal("pending_usd", { precision: 10, scale: 2 }).default("0.00").notNull(),
  availableUsd: decimal("available_usd", { precision: 10, scale: 2 }).default("0.00").notNull(),
  updatedAt: timestamp2("updated_at").defaultNow()
}, (table) => [
  index("seller_balances_seller_id_idx").on(table.sellerId)
]);
var orderItems = pgTable2("order_items", {
  id: varchar2("id").primaryKey().default(sql2`gen_random_uuid()`),
  orderId: varchar2("order_id").notNull().references(() => orders.id),
  productId: varchar2("product_id").notNull().references(() => products.id),
  productName: text2("product_name").notNull(),
  quantity: integer("quantity").notNull(),
  priceUsd: decimal("price_usd", { precision: 10, scale: 2 }).notNull()
});
var rolesRelations = relations(roles, ({ many }) => ({
  userRoles: many(userRoles)
}));
var userRolesRelations = relations(userRoles, ({ one }) => ({
  role: one(roles, {
    fields: [userRoles.roleId],
    references: [roles.id]
  })
}));
var sellerBalancesRelations = relations(sellerBalances, ({ one }) => ({
  seller: one(sellers, {
    fields: [sellerBalances.sellerId],
    references: [sellers.id]
  })
}));
var sellersRelations = relations(sellers, ({ many, one }) => ({
  products: many(products),
  orders: many(orders),
  balance: one(sellerBalances)
}));
var productsRelations = relations(products, ({ one }) => ({
  seller: one(sellers, {
    fields: [products.sellerId],
    references: [sellers.id]
  }),
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id]
  })
}));
var ordersRelations = relations(orders, ({ one, many }) => ({
  seller: one(sellers, {
    fields: [orders.sellerId],
    references: [sellers.id]
  }),
  items: many(orderItems)
}));
var orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id]
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id]
  })
}));
var categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products)
}));
var insertCategorySchema = createInsertSchema(categories).omit({ id: true });
var insertSellerSchema = createInsertSchema(sellers).omit({
  id: true,
  commissionRate: true,
  appliedAt: true,
  reviewedAt: true,
  reviewedBy: true,
  rejectionReason: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true
});
var insertProductSchema = createInsertSchema(products).omit({ id: true, createdAt: true, updatedAt: true, deletedAt: true });
var createProductSchema = z.object({
  name: z.string().min(2, "Product name is required"),
  nameAr: z.string().nullable().optional(),
  description: z.string().min(20, "Description must be at least 20 characters"),
  descriptionAr: z.string().nullable().optional(),
  priceUsd: z.string().refine((val) => {
    const num = parseFloat(val);
    return !isNaN(num) && num > 0;
  }, "Price must be a positive number"),
  categoryId: z.string().min(1, "Category is required"),
  images: z.array(z.string()).min(1, "At least one image is required").max(5, "Maximum 5 images allowed"),
  isAvailable: z.boolean().optional().default(true)
});
var updateProductSchema = z.object({
  name: z.string().min(2, "Product name is required").optional(),
  nameAr: z.string().nullable().optional(),
  description: z.string().min(20, "Description must be at least 20 characters").optional(),
  descriptionAr: z.string().nullable().optional(),
  priceUsd: z.string().refine((val) => {
    const num = parseFloat(val);
    return !isNaN(num) && num > 0;
  }, "Price must be a positive number").optional(),
  categoryId: z.string().min(1, "Category is required").optional(),
  images: z.array(z.string()).min(1, "At least one image is required").max(5, "Maximum 5 images allowed").optional(),
  isAvailable: z.boolean().optional()
});
var insertOrderSchema = createInsertSchema(orders).omit({ id: true, orderNumber: true, sellerNetUsd: true, createdAt: true, updatedAt: true, deletedAt: true });
var insertOrderItemSchema = createInsertSchema(orderItems).omit({ id: true });
var createOrderSchema = z.object({
  sellerId: z.string(),
  buyerName: z.string().min(2),
  buyerPhone: z.string().min(8),
  buyerEmail: z.string().email().nullable().optional(),
  deliveryAddress: z.string().min(10),
  deliveryNotes: z.string().nullable().optional(),
  items: z.array(z.object({
    productId: z.string(),
    productName: z.string(),
    quantity: z.number().int().positive(),
    priceUsd: z.string()
  })).min(1)
});
var sellerApplicationSchema = z.object({
  businessName: z.string().min(2, "Business name is required"),
  businessNameAr: z.string().nullable().optional(),
  phone: z.string().min(8, "Valid phone number required"),
  location: z.string().min(2, "Location is required"),
  bio: z.string().nullable().optional()
});

// server/db.ts
var { Pool } = pg;
function getDatabaseUrl() {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL;
}
var databaseUrl = getDatabaseUrl();
if (!databaseUrl && !process.env.VERCEL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?"
  );
}
var pool = new Pool({
  connectionString: databaseUrl || "postgresql://missing:missing@127.0.0.1:5432/missing"
});
var db = drizzle(pool, { schema: schema_exports });

// server/storage.ts
import { eq, and, desc, isNull, sql as sql3 } from "drizzle-orm";
var DatabaseStorage = class {
  // ========== USERS ==========
  async getUser(id) {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }
  async getUserByEmail(email) {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }
  async createUser(insertUser) {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }
  // ========== CATEGORIES ==========
  async getCategories() {
    return await db.select().from(categories);
  }
  async getCategoryById(id) {
    const [category] = await db.select().from(categories).where(eq(categories.id, id));
    return category;
  }
  async getCategoryBySlug(slug) {
    const [category] = await db.select().from(categories).where(eq(categories.slug, slug));
    return category;
  }
  async createCategory(category) {
    const [newCategory] = await db.insert(categories).values(category).returning();
    return newCategory;
  }
  // ========== SELLERS (soft-delete aware) ==========
  async getSellers(opts) {
    const conditions = opts?.includeDeleted ? [] : [isNull(sellers.deletedAt)];
    if (conditions.length > 0) {
      return await db.select().from(sellers).where(and(...conditions)).orderBy(desc(sellers.createdAt));
    }
    return await db.select().from(sellers).orderBy(desc(sellers.createdAt));
  }
  async getApprovedSellers() {
    return await db.select().from(sellers).where(and(eq(sellers.status, "approved"), isNull(sellers.deletedAt))).orderBy(desc(sellers.createdAt));
  }
  async getSellerById(id) {
    const [seller] = await db.select().from(sellers).where(and(eq(sellers.id, id), isNull(sellers.deletedAt)));
    return seller;
  }
  async getSellerByUserId(userId) {
    const [seller] = await db.select().from(sellers).where(and(eq(sellers.ownerUserId, userId), isNull(sellers.deletedAt)));
    return seller;
  }
  async createSeller(seller) {
    const [newSeller] = await db.insert(sellers).values(seller).returning();
    await db.insert(sellerBalances).values({ sellerId: newSeller.id }).onConflictDoNothing();
    return newSeller;
  }
  async updateSellerStatus(id, status) {
    const [updatedSeller] = await db.update(sellers).set({ status, updatedAt: /* @__PURE__ */ new Date() }).where(and(eq(sellers.id, id), isNull(sellers.deletedAt))).returning();
    return updatedSeller;
  }
  async updateSellerReview(id, reviewData) {
    const [updatedSeller] = await db.update(sellers).set({
      status: reviewData.status,
      reviewedAt: reviewData.reviewedAt,
      reviewedBy: reviewData.reviewedBy,
      rejectionReason: reviewData.rejectionReason || null,
      updatedAt: /* @__PURE__ */ new Date()
    }).where(and(eq(sellers.id, id), isNull(sellers.deletedAt))).returning();
    return updatedSeller;
  }
  async softDeleteSeller(id) {
    const [deleted] = await db.update(sellers).set({ deletedAt: /* @__PURE__ */ new Date(), updatedAt: /* @__PURE__ */ new Date() }).where(and(eq(sellers.id, id), isNull(sellers.deletedAt))).returning();
    return deleted;
  }
  // ========== PRODUCTS (soft-delete aware) ==========
  async getProducts() {
    return await db.select().from(products).where(isNull(products.deletedAt)).orderBy(desc(products.createdAt));
  }
  async getAvailableProducts() {
    const result = await db.select({
      product: products,
      seller: sellers,
      category: categories
    }).from(products).innerJoin(sellers, eq(products.sellerId, sellers.id)).innerJoin(categories, eq(products.categoryId, categories.id)).where(and(
      eq(products.isAvailable, true),
      eq(sellers.status, "approved"),
      isNull(products.deletedAt),
      isNull(sellers.deletedAt)
    )).orderBy(desc(products.createdAt));
    return result.map((r) => ({
      ...r.product,
      seller: r.seller,
      category: r.category
    }));
  }
  async getFeaturedProducts() {
    const result = await db.select({
      product: products,
      seller: sellers,
      category: categories
    }).from(products).innerJoin(sellers, eq(products.sellerId, sellers.id)).innerJoin(categories, eq(products.categoryId, categories.id)).where(and(
      eq(products.isAvailable, true),
      eq(products.isFeatured, true),
      eq(sellers.status, "approved"),
      isNull(products.deletedAt),
      isNull(sellers.deletedAt)
    )).orderBy(desc(products.createdAt));
    return result.map((r) => ({
      ...r.product,
      seller: r.seller,
      category: r.category
    }));
  }
  async getProductById(id) {
    const [result] = await db.select({
      product: products,
      seller: sellers,
      category: categories
    }).from(products).innerJoin(sellers, eq(products.sellerId, sellers.id)).innerJoin(categories, eq(products.categoryId, categories.id)).where(and(eq(products.id, id), isNull(products.deletedAt)));
    if (!result) return void 0;
    return {
      ...result.product,
      seller: result.seller,
      category: result.category
    };
  }
  async getProductsBySeller(sellerId) {
    const result = await db.select({
      product: products,
      category: categories
    }).from(products).innerJoin(categories, eq(products.categoryId, categories.id)).where(and(eq(products.sellerId, sellerId), isNull(products.deletedAt))).orderBy(desc(products.createdAt));
    return result.map((r) => ({
      ...r.product,
      category: r.category
    }));
  }
  async getProductsByCategory(categoryId) {
    const result = await db.select({
      product: products,
      seller: sellers,
      category: categories
    }).from(products).innerJoin(sellers, eq(products.sellerId, sellers.id)).innerJoin(categories, eq(products.categoryId, categories.id)).where(and(
      eq(products.categoryId, categoryId),
      eq(products.isAvailable, true),
      eq(sellers.status, "approved"),
      isNull(products.deletedAt),
      isNull(sellers.deletedAt)
    )).orderBy(desc(products.createdAt));
    return result.map((r) => ({
      ...r.product,
      seller: r.seller,
      category: r.category
    }));
  }
  async createProduct(product) {
    const [newProduct] = await db.insert(products).values(product).returning();
    return newProduct;
  }
  async updateProduct(id, product) {
    const [updatedProduct] = await db.update(products).set({ ...product, updatedAt: /* @__PURE__ */ new Date() }).where(and(eq(products.id, id), isNull(products.deletedAt))).returning();
    return updatedProduct;
  }
  async softDeleteProduct(id) {
    const [deleted] = await db.update(products).set({ deletedAt: /* @__PURE__ */ new Date(), updatedAt: /* @__PURE__ */ new Date() }).where(and(eq(products.id, id), isNull(products.deletedAt))).returning();
    return deleted;
  }
  // ========== ORDERS (soft-delete aware) ==========
  async getOrders(opts) {
    const conditions = opts?.includeDeleted ? [] : [isNull(orders.deletedAt)];
    if (conditions.length > 0) {
      return await db.select().from(orders).where(and(...conditions)).orderBy(desc(orders.createdAt));
    }
    return await db.select().from(orders).orderBy(desc(orders.createdAt));
  }
  async getOrderById(id) {
    const [order] = await db.select().from(orders).where(and(eq(orders.id, id), isNull(orders.deletedAt)));
    if (!order) return void 0;
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, id));
    return { ...order, items };
  }
  async getOrderByNumber(orderNumber) {
    const normalized = orderNumber.trim().toUpperCase();
    if (!normalized) return void 0;
    const [order] = await db.select().from(orders).where(and(eq(orders.orderNumber, normalized), isNull(orders.deletedAt)));
    if (!order) return void 0;
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
    return { ...order, items };
  }
  async getOrdersBySeller(sellerId) {
    return await db.select().from(orders).where(and(eq(orders.sellerId, sellerId), isNull(orders.deletedAt))).orderBy(desc(orders.createdAt));
  }
  async softDeleteOrder(id) {
    const [deleted] = await db.update(orders).set({ deletedAt: /* @__PURE__ */ new Date(), updatedAt: /* @__PURE__ */ new Date() }).where(and(eq(orders.id, id), isNull(orders.deletedAt))).returning();
    return deleted;
  }
  // ========== SELLER BALANCES ==========
  async getSellerBalance(sellerId) {
    const [balance] = await db.select().from(sellerBalances).where(eq(sellerBalances.sellerId, sellerId));
    return balance;
  }
  // ========== RBAC ==========
  async userHasRole(userId, roleName) {
    const [result] = await db.select({ count: sql3`count(*)::int` }).from(userRoles).innerJoin(roles, eq(userRoles.roleId, roles.id)).where(and(eq(userRoles.userId, userId), eq(roles.name, roleName)));
    return (result?.count ?? 0) > 0;
  }
  async getUserRoles(userId) {
    const result = await db.select({ name: roles.name }).from(userRoles).innerJoin(roles, eq(userRoles.roleId, roles.id)).where(eq(userRoles.userId, userId));
    return result.map((r) => r.name);
  }
  async ensureRole(roleName, description) {
    await db.insert(roles).values({ name: roleName, description: description ?? null }).onConflictDoNothing();
  }
  async assignRoleToUser(userId, roleName) {
    const [role] = await db.select().from(roles).where(eq(roles.name, roleName));
    if (!role) return;
    await db.insert(userRoles).values({ userId, roleId: role.id }).onConflictDoNothing();
  }
  // ========== AUDIT LOGGING ==========
  async logAdminAction(action) {
    const [logged] = await db.insert(adminActions).values(action).returning();
    return logged;
  }
  async getAdminActions(opts) {
    const limit = opts?.limit ?? 50;
    const offset = opts?.offset ?? 0;
    return await db.select().from(adminActions).orderBy(desc(adminActions.createdAt)).limit(limit).offset(offset);
  }
};
var storage = new DatabaseStorage();

// server/routes.ts
import { z as z3 } from "zod";

// server/services/seller.ts
import { eq as eq2, and as and2, isNull as isNull2 } from "drizzle-orm";
var SellerApplicationError = class extends Error {
  constructor(message, code) {
    super(message);
    this.code = code;
    this.name = "SellerApplicationError";
  }
};
var VALID_TRANSITIONS = {
  pending: ["approved", "rejected"],
  approved: ["suspended"],
  rejected: ["pending"],
  suspended: ["approved"]
};
function assertTransition(currentStatus, targetStatus) {
  const allowed = VALID_TRANSITIONS[currentStatus];
  if (!allowed || !allowed.includes(targetStatus)) {
    throw new SellerApplicationError(
      `Cannot transition from "${currentStatus}" to "${targetStatus}".`,
      "INVALID_STATUS_TRANSITION"
    );
  }
}
async function applyToBecomeSeller(userId, application) {
  const existingSeller = await storage.getSellerByUserId(userId);
  if (existingSeller && existingSeller.status === "rejected") {
    assertTransition("rejected", "pending");
    const updated = await storage.updateSellerStatus(existingSeller.id, "pending");
    if (!updated) {
      throw new SellerApplicationError("Failed to re-apply", "UPDATE_FAILED");
    }
    return updated;
  }
  if (existingSeller) {
    throw new SellerApplicationError(
      "You already have a seller application",
      "ALREADY_APPLIED"
    );
  }
  const seller = await storage.createSeller({
    ownerUserId: userId,
    businessName: application.businessName,
    businessNameAr: application.businessNameAr || null,
    phone: application.phone,
    location: application.location,
    bio: application.bio || null,
    status: "pending"
  });
  return seller;
}
async function approveSeller(sellerId, adminUserId) {
  const seller = await storage.getSellerById(sellerId);
  if (!seller) {
    throw new SellerApplicationError("Seller not found", "NOT_FOUND");
  }
  assertTransition(seller.status, "approved");
  const updatedSeller = await db.transaction(async (tx) => {
    const [updated] = await tx.update(sellers).set({
      status: "approved",
      reviewedAt: /* @__PURE__ */ new Date(),
      reviewedBy: adminUserId,
      rejectionReason: null,
      updatedAt: /* @__PURE__ */ new Date()
    }).where(and2(eq2(sellers.id, sellerId), isNull2(sellers.deletedAt))).returning();
    if (!updated) {
      throw new SellerApplicationError("Failed to update seller", "UPDATE_FAILED");
    }
    const [sellerRole] = await tx.select().from(roles).where(eq2(roles.name, "seller"));
    if (sellerRole) {
      await tx.insert(userRoles).values({ userId: updated.ownerUserId, roleId: sellerRole.id }).onConflictDoNothing();
    }
    return updated;
  });
  return updatedSeller;
}
async function rejectSeller(sellerId, adminUserId, reason) {
  const seller = await storage.getSellerById(sellerId);
  if (!seller) {
    throw new SellerApplicationError("Seller not found", "NOT_FOUND");
  }
  assertTransition(seller.status, "rejected");
  const updatedSeller = await storage.updateSellerReview(sellerId, {
    status: "rejected",
    reviewedAt: /* @__PURE__ */ new Date(),
    reviewedBy: adminUserId,
    rejectionReason: reason?.trim() || null
  });
  if (!updatedSeller) {
    throw new SellerApplicationError("Failed to update seller", "UPDATE_FAILED");
  }
  return updatedSeller;
}
async function suspendSeller(sellerId, adminUserId, reason) {
  const seller = await storage.getSellerById(sellerId);
  if (!seller) {
    throw new SellerApplicationError("Seller not found", "NOT_FOUND");
  }
  assertTransition(seller.status, "suspended");
  const updatedSeller = await storage.updateSellerReview(sellerId, {
    status: "suspended",
    reviewedAt: /* @__PURE__ */ new Date(),
    reviewedBy: adminUserId,
    rejectionReason: reason?.trim() || null
  });
  if (!updatedSeller) {
    throw new SellerApplicationError("Failed to update seller", "UPDATE_FAILED");
  }
  return updatedSeller;
}

// server/services/order.ts
import { eq as eq3, and as and3, isNull as isNull3, sql as sql4 } from "drizzle-orm";
var OrderError = class extends Error {
  constructor(message, code) {
    super(message);
    this.code = code;
    this.name = "OrderError";
  }
};
var ALLOWED_TRANSITIONS = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: []
};
async function createOrderTransactional(orderData, items) {
  const orderNumber = `SA-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
  const sellerNet = parseFloat(orderData.sellerNetUsd);
  return await db.transaction(async (tx) => {
    const [newOrder] = await tx.insert(orders).values({ ...orderData, orderNumber }).returning();
    if (items.length > 0) {
      await tx.insert(orderItems).values(
        items.map((item) => ({ ...item, orderId: newOrder.id }))
      );
    }
    if (orderData.paymentMethod === "cod") {
      const result = await tx.update(sellerBalances).set({
        pendingUsd: sql4`${sellerBalances.pendingUsd}::numeric + ${sellerNet.toFixed(2)}::numeric`,
        updatedAt: /* @__PURE__ */ new Date()
      }).where(eq3(sellerBalances.sellerId, orderData.sellerId)).returning();
      if (result.length === 0) {
        throw new OrderError(
          "Seller balance record not found",
          "BALANCE_NOT_FOUND"
        );
      }
    }
    return newOrder;
  });
}
async function updateOrderWithStateMachine(orderId, newStatus) {
  const [order] = await db.select().from(orders).where(and3(eq3(orders.id, orderId), isNull3(orders.deletedAt)));
  if (!order) {
    throw new OrderError("Order not found", "NOT_FOUND");
  }
  if (order.status === newStatus) {
    throw new OrderError(
      `Order is already "${newStatus}"`,
      "SAME_STATUS"
    );
  }
  const allowed = ALLOWED_TRANSITIONS[order.status];
  if (!allowed || !allowed.includes(newStatus)) {
    throw new OrderError(
      `Cannot transition from "${order.status}" to "${newStatus}"`,
      "INVALID_STATUS_TRANSITION"
    );
  }
  const sellerNet = parseFloat(order.sellerNetUsd);
  return await db.transaction(async (tx) => {
    const updateData = {
      status: newStatus,
      updatedAt: /* @__PURE__ */ new Date()
    };
    if (newStatus === "delivered" && order.paymentMethod === "cod") {
      updateData.paymentStatus = "collected";
      const result = await tx.update(sellerBalances).set({
        pendingUsd: sql4`${sellerBalances.pendingUsd}::numeric - ${sellerNet.toFixed(2)}::numeric`,
        availableUsd: sql4`${sellerBalances.availableUsd}::numeric + ${sellerNet.toFixed(2)}::numeric`,
        updatedAt: /* @__PURE__ */ new Date()
      }).where(
        and3(
          eq3(sellerBalances.sellerId, order.sellerId),
          sql4`${sellerBalances.pendingUsd}::numeric >= ${sellerNet.toFixed(2)}::numeric`
        )
      ).returning();
      if (result.length === 0) {
        throw new OrderError(
          "Insufficient pending balance \u2014 possible double-delivery or data inconsistency",
          "NEGATIVE_BALANCE"
        );
      }
    }
    if (newStatus === "cancelled" && order.paymentMethod === "cod" && order.paymentStatus === "pending") {
      updateData.paymentStatus = "failed";
      const result = await tx.update(sellerBalances).set({
        pendingUsd: sql4`${sellerBalances.pendingUsd}::numeric - ${sellerNet.toFixed(2)}::numeric`,
        updatedAt: /* @__PURE__ */ new Date()
      }).where(
        and3(
          eq3(sellerBalances.sellerId, order.sellerId),
          sql4`${sellerBalances.pendingUsd}::numeric >= ${sellerNet.toFixed(2)}::numeric`
        )
      ).returning();
      if (result.length === 0) {
        throw new OrderError(
          "Insufficient pending balance \u2014 possible data inconsistency",
          "NEGATIVE_BALANCE"
        );
      }
    }
    const [updatedOrder] = await tx.update(orders).set(updateData).where(eq3(orders.id, orderId)).returning();
    return updatedOrder;
  });
}

// server/utils/guards.ts
var ForbiddenError = class extends Error {
  statusCode = 403;
  constructor(message) {
    super(message);
    this.name = "ForbiddenError";
  }
};
async function requireApprovedSeller(userId) {
  const seller = await storage.getSellerByUserId(userId);
  if (!seller) {
    throw new ForbiddenError("Seller access required");
  }
  if (seller.status !== "approved") {
    throw new ForbiddenError("Seller application is pending approval");
  }
  return seller;
}

// server/middleware/auth.ts
import jwt from "jsonwebtoken";
function authenticateJWT(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  const token = authHeader.slice(7);
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    res.status(500).json({ error: "Server configuration error" });
    return;
  }
  try {
    const payload = jwt.verify(token, secret);
    if (!payload.sub) {
      res.status(401).json({ error: "Invalid token" });
      return;
    }
    req.user = { id: payload.sub };
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}
function requireAuth(req, res, next) {
  authenticateJWT(req, res, next);
}
function requireRole(roleName) {
  return (req, res, next) => {
    if (!req.user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    storage.userHasRole(req.user.id, roleName).then((hasRole) => {
      if (!hasRole) {
        res.status(403).json({ error: `Role '${roleName}' required` });
        return;
      }
      next();
    }).catch(next);
  };
}
function optionalJWT(req, _res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    next();
    return;
  }
  const token = authHeader.slice(7);
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    next();
    return;
  }
  try {
    const payload = jwt.verify(token, secret);
    if (payload.sub) {
      req.user = { id: payload.sub };
    }
  } catch {
  }
  next();
}

// server/services/auth.ts
import bcrypt from "bcryptjs";
import jwt2 from "jsonwebtoken";
import { z as z2 } from "zod";
import { eq as eq4 } from "drizzle-orm";
var BCRYPT_ROUNDS = 12;
var registerSchema = z2.object({
  email: z2.string().email("Valid email required"),
  password: z2.string().min(8, "Password must be at least 8 characters"),
  firstName: z2.string().optional(),
  lastName: z2.string().optional()
});
var loginSchema = z2.object({
  email: z2.string().email("Valid email required"),
  password: z2.string().min(1, "Password required")
});
var AuthError = class extends Error {
  constructor(message, code, status = 400) {
    super(message);
    this.code = code;
    this.status = status;
    this.name = "AuthError";
  }
};
function generateAccessToken(userId) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is required");
  return jwt2.sign({ sub: userId }, secret, { expiresIn: "7d" });
}
function getSafeUser(user) {
  const { passwordHash: _passwordHash, ...safe } = user;
  return safe;
}
async function registerUser(input) {
  const parsed = registerSchema.parse(input);
  const email = parsed.email.toLowerCase().trim();
  const existing = await storage.getUserByEmail(email);
  if (existing) {
    throw new AuthError("Email already registered", "EMAIL_EXISTS", 409);
  }
  const passwordHash = await bcrypt.hash(parsed.password, BCRYPT_ROUNDS);
  await storage.ensureRole("buyer", "Standard buyer account");
  const newUser = await db.transaction(async (tx) => {
    const [created] = await tx.insert(users).values({
      email,
      passwordHash,
      firstName: parsed.firstName ?? null,
      lastName: parsed.lastName ?? null
    }).returning();
    const [buyerRole] = await tx.select().from(roles).where(eq4(roles.name, "buyer"));
    if (buyerRole) {
      await tx.insert(userRoles).values({ userId: created.id, roleId: buyerRole.id }).onConflictDoNothing();
    }
    return created;
  });
  const token = generateAccessToken(newUser.id);
  const roleNames = await storage.getUserRoles(newUser.id);
  return { user: getSafeUser(newUser), token, roles: roleNames };
}
async function loginUser(input) {
  const parsed = loginSchema.parse(input);
  const email = parsed.email.toLowerCase().trim();
  const user = await storage.getUserByEmail(email);
  const dummyHash = "$2b$12$invalidhashusedtoensureconstanttimepath.........";
  const hashToCompare = user?.passwordHash ?? dummyHash;
  const passwordValid = await bcrypt.compare(parsed.password, hashToCompare);
  if (!user || !passwordValid || !user.passwordHash) {
    throw new AuthError("Invalid email or password", "INVALID_CREDENTIALS", 401);
  }
  if (!user.isActive) {
    throw new AuthError("Account is deactivated", "ACCOUNT_INACTIVE", 403);
  }
  const token = generateAccessToken(user.id);
  const roles2 = await storage.getUserRoles(user.id);
  return { user: getSafeUser(user), token, roles: roles2 };
}

// server/routes.ts
function p(v) {
  return Array.isArray(v) ? v[0] : v;
}
function q(v) {
  if (v === void 0) return void 0;
  return Array.isArray(v) ? v[0] : v;
}
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch((err) => {
      if (err instanceof ForbiddenError) {
        return res.status(403).json({ error: err.message });
      }
      next(err);
    });
  };
}
function registerRoutes(app2) {
  app2.post("/api/auth/register", asyncHandler(async (req, res) => {
    try {
      const { user, token, roles: roles2 } = await registerUser(req.body);
      res.status(201).json({ user, token, roles: roles2 });
    } catch (err) {
      if (err instanceof AuthError) {
        return res.status(err.status).json({ error: err.message, code: err.code });
      }
      if (err instanceof z3.ZodError) {
        return res.status(400).json({ error: err.errors[0]?.message ?? "Validation error" });
      }
      throw err;
    }
  }));
  app2.post("/api/auth/login", asyncHandler(async (req, res) => {
    try {
      const { user, token, roles: roles2 } = await loginUser(req.body);
      res.json({ user, token, roles: roles2 });
    } catch (err) {
      if (err instanceof AuthError) {
        return res.status(err.status).json({ error: err.message, code: err.code });
      }
      if (err instanceof z3.ZodError) {
        return res.status(400).json({ error: err.errors[0]?.message ?? "Validation error" });
      }
      throw err;
    }
  }));
  app2.get("/api/auth/me", requireAuth, asyncHandler(async (req, res) => {
    const user = await storage.getUser(req.user.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    const roles2 = await storage.getUserRoles(req.user.id);
    res.json({ user: getSafeUser(user), roles: roles2 });
  }));
  app2.post("/api/auth/logout", (_req, res) => {
    res.json({ success: true });
  });
  app2.get("/api/categories", asyncHandler(async (_req, res) => {
    const cats = await storage.getCategories();
    res.json(cats);
  }));
  app2.get("/api/categories/:slug", asyncHandler(async (req, res) => {
    const category = await storage.getCategoryBySlug(p(req.params.slug));
    if (!category) {
      return res.status(404).json({ error: "Category not found" });
    }
    res.json(category);
  }));
  app2.post("/api/categories", requireAuth, requireRole("admin"), asyncHandler(async (req, res) => {
    const data = insertCategorySchema.parse(req.body);
    const category = await storage.createCategory(data);
    await storage.logAdminAction({
      adminUserId: req.user.id,
      action: "create_category",
      targetType: "category",
      targetId: category.id,
      metadata: { name: category.name }
    });
    res.status(201).json(category);
  }));
  app2.get("/api/sellers", asyncHandler(async (_req, res) => {
    const approvedSellers = await storage.getApprovedSellers();
    res.json(approvedSellers);
  }));
  app2.get("/api/sellers/me", requireAuth, asyncHandler(async (req, res) => {
    const seller = await storage.getSellerByUserId(req.user.id);
    if (!seller) {
      return res.status(404).json({ error: "Seller profile not found" });
    }
    res.json(seller);
  }));
  app2.get("/api/sellers/me/products", requireAuth, asyncHandler(async (req, res) => {
    const seller = await requireApprovedSeller(req.user.id);
    const sellerProducts = await storage.getProductsBySeller(seller.id);
    res.json(sellerProducts);
  }));
  app2.get("/api/sellers/me/orders", requireAuth, asyncHandler(async (req, res) => {
    const seller = await requireApprovedSeller(req.user.id);
    const sellerOrders = await storage.getOrdersBySeller(seller.id);
    res.json(sellerOrders);
  }));
  app2.get("/api/sellers/me/balance", requireAuth, asyncHandler(async (req, res) => {
    const seller = await requireApprovedSeller(req.user.id);
    const balance = await storage.getSellerBalance(seller.id);
    if (!balance) {
      return res.status(404).json({ error: "Balance not found" });
    }
    res.json(balance);
  }));
  app2.get("/api/sellers/:id", asyncHandler(async (req, res) => {
    const seller = await storage.getSellerById(p(req.params.id));
    if (!seller || seller.status !== "approved") {
      return res.status(404).json({ error: "Seller not found" });
    }
    res.json(seller);
  }));
  app2.get("/api/sellers/:id/products", asyncHandler(async (req, res) => {
    const id = p(req.params.id);
    const seller = await storage.getSellerById(id);
    if (!seller || seller.status !== "approved") {
      return res.status(404).json({ error: "Seller not found" });
    }
    const sellerProducts = await storage.getProductsBySeller(id);
    res.json(sellerProducts.filter((prod) => prod.isAvailable));
  }));
  app2.post("/api/sellers/apply", requireAuth, asyncHandler(async (req, res) => {
    try {
      const application = sellerApplicationSchema.parse(req.body);
      const seller = await applyToBecomeSeller(req.user.id, application);
      res.status(201).json(seller);
    } catch (error) {
      if (error instanceof SellerApplicationError) {
        return res.status(400).json({ error: error.message, code: error.code });
      }
      throw error;
    }
  }));
  app2.get("/api/products", asyncHandler(async (req, res) => {
    const category = q(req.query.category);
    const featured = q(req.query.featured);
    const search = q(req.query.search);
    let productList;
    if (featured === "true") {
      productList = await storage.getFeaturedProducts();
    } else if (category) {
      const catBySlug = await storage.getCategoryBySlug(category);
      productList = await storage.getProductsByCategory(catBySlug ? catBySlug.id : category);
    } else {
      productList = await storage.getAvailableProducts();
    }
    if (search) {
      const searchLower = search.toLowerCase();
      productList = productList.filter(
        (prod) => prod.name.toLowerCase().includes(searchLower) || prod.description.toLowerCase().includes(searchLower) || prod.nameAr && prod.nameAr.toLowerCase().includes(searchLower) || prod.descriptionAr && prod.descriptionAr.toLowerCase().includes(searchLower) || prod.seller?.businessName.toLowerCase().includes(searchLower)
      );
    }
    res.json(productList);
  }));
  app2.get("/api/products/:id", asyncHandler(async (req, res) => {
    const product = await storage.getProductById(p(req.params.id));
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json(product);
  }));
  app2.post("/api/products", requireAuth, asyncHandler(async (req, res) => {
    const seller = await requireApprovedSeller(req.user.id);
    const validated = createProductSchema.parse(req.body);
    const category = await storage.getCategoryById(validated.categoryId);
    if (!category) {
      return res.status(400).json({ error: "Invalid category" });
    }
    const product = await storage.createProduct({
      ...validated,
      sellerId: seller.id,
      isFeatured: false
    });
    res.status(201).json(product);
  }));
  app2.patch("/api/products/:id", requireAuth, asyncHandler(async (req, res) => {
    const productId = p(req.params.id);
    const seller = await requireApprovedSeller(req.user.id);
    const existingProduct = await storage.getProductById(productId);
    if (!existingProduct) {
      return res.status(404).json({ error: "Product not found" });
    }
    if (existingProduct.sellerId !== seller.id) {
      return res.status(403).json({ error: "Access denied" });
    }
    const validated = updateProductSchema.parse(req.body);
    if (validated.categoryId) {
      const category = await storage.getCategoryById(validated.categoryId);
      if (!category) {
        return res.status(400).json({ error: "Invalid category" });
      }
    }
    const product = await storage.updateProduct(productId, validated);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json(product);
  }));
  app2.delete("/api/products/:id", requireAuth, asyncHandler(async (req, res) => {
    const productId = p(req.params.id);
    const seller = await requireApprovedSeller(req.user.id);
    const existingProduct = await storage.getProductById(productId);
    if (!existingProduct) {
      return res.status(404).json({ error: "Product not found" });
    }
    if (existingProduct.sellerId !== seller.id) {
      return res.status(403).json({ error: "Access denied" });
    }
    const deleted = await storage.softDeleteProduct(productId);
    if (!deleted) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json({ message: "Product deleted" });
  }));
  app2.get("/api/orders/track/:orderNumber", asyncHandler(async (req, res) => {
    const orderNumber = p(req.params.orderNumber).trim().toUpperCase();
    if (!orderNumber || orderNumber.length < 4) {
      return res.status(400).json({ error: "Please provide a valid order reference number" });
    }
    const order = await storage.getOrderByNumber(orderNumber);
    if (!order) {
      return res.status(404).json({ error: `No order found with reference "${orderNumber}"` });
    }
    const seller = await storage.getSellerById(order.sellerId);
    const nameParts = order.buyerName.trim().split(/\s+/);
    const maskedBuyer = nameParts.length > 1 ? `${nameParts[0]} ${nameParts[nameParts.length - 1][0]}.` : nameParts[0];
    const addressParts = order.deliveryAddress.split(",").map((s) => s.trim()).filter(Boolean);
    const deliveryRegion = addressParts.length > 0 ? addressParts[addressParts.length - 1] : "Lebanon";
    res.json({
      orderNumber: order.orderNumber,
      status: order.status,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      subtotalUsd: order.subtotalUsd,
      totalUsd: order.totalUsd,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      buyerDisplayName: maskedBuyer,
      deliveryRegion,
      items: order.items.map((item) => ({
        id: item.id,
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        priceUsd: item.priceUsd
      })),
      seller: seller ? {
        id: seller.id,
        businessName: seller.businessName,
        businessNameAr: seller.businessNameAr,
        location: seller.location,
        phone: seller.phone,
        profileImage: seller.profileImage
      } : null
    });
  }));
  app2.post("/api/orders", optionalJWT, asyncHandler(async (req, res) => {
    const data = createOrderSchema.parse(req.body);
    const seller = await storage.getSellerById(data.sellerId);
    if (!seller || seller.status !== "approved") {
      return res.status(400).json({ error: "Invalid seller" });
    }
    const validatedItems = [];
    let subtotal = 0;
    for (const item of data.items) {
      const product = await storage.getProductById(item.productId);
      if (!product) {
        return res.status(400).json({ error: `Product ${item.productId} not found` });
      }
      if (!product.isAvailable) {
        return res.status(400).json({ error: `Product "${product.name}" is not available` });
      }
      if (product.sellerId !== data.sellerId) {
        return res.status(400).json({ error: `Product "${product.name}" does not belong to this seller` });
      }
      const serverPrice = Number(product.priceUsd);
      const itemTotal = serverPrice * item.quantity;
      subtotal += itemTotal;
      validatedItems.push({
        orderId: "",
        productId: product.id,
        productName: product.name,
        quantity: item.quantity,
        priceUsd: serverPrice.toFixed(2)
      });
    }
    const commissionRate = Number(seller.commissionRate);
    const commission = subtotal * commissionRate;
    const sellerNet = subtotal - commission;
    const total = subtotal;
    const orderData = {
      sellerId: data.sellerId,
      buyerUserId: req.user?.id ?? null,
      buyerName: data.buyerName,
      buyerPhone: data.buyerPhone,
      buyerEmail: data.buyerEmail || null,
      deliveryAddress: data.deliveryAddress,
      deliveryNotes: data.deliveryNotes || null,
      subtotalUsd: subtotal.toFixed(2),
      commissionUsd: commission.toFixed(2),
      sellerNetUsd: sellerNet.toFixed(2),
      totalUsd: total.toFixed(2),
      status: "pending",
      paymentMethod: "cod",
      paymentStatus: "pending"
    };
    const order = await createOrderTransactional(orderData, validatedItems);
    res.status(201).json(order);
  }));
  app2.patch("/api/orders/:id/status", requireAuth, asyncHandler(async (req, res) => {
    const orderId = p(req.params.id);
    const seller = await requireApprovedSeller(req.user.id);
    const existingOrder = await storage.getOrderById(orderId);
    if (!existingOrder) {
      return res.status(404).json({ error: "Order not found" });
    }
    if (existingOrder.sellerId !== seller.id) {
      return res.status(403).json({ error: "Access denied" });
    }
    const { status } = req.body;
    try {
      const updatedOrder = await updateOrderWithStateMachine(orderId, status);
      res.json(updatedOrder);
    } catch (err) {
      if (err instanceof OrderError) {
        const statusCode = err.code === "SAME_STATUS" || err.code === "INVALID_STATUS_TRANSITION" ? 400 : 500;
        return res.status(statusCode).json({ error: err.message, code: err.code });
      }
      throw err;
    }
  }));
  app2.get("/api/admin/sellers", requireAuth, requireRole("admin"), asyncHandler(async (req, res) => {
    const allSellers = await storage.getSellers();
    res.json(allSellers);
  }));
  app2.patch("/api/admin/sellers/:id/status", requireAuth, requireRole("admin"), asyncHandler(async (req, res) => {
    const sellerId = p(req.params.id);
    const adminSellerStatusSchema = z3.object({
      status: z3.enum(["approved", "rejected", "suspended"]),
      rejectionReason: z3.string().optional()
    });
    const { status, rejectionReason } = adminSellerStatusSchema.parse(req.body);
    try {
      let seller;
      if (status === "approved") {
        seller = await approveSeller(sellerId, req.user.id);
      } else if (status === "rejected") {
        seller = await rejectSeller(sellerId, req.user.id, rejectionReason || "");
      } else if (status === "suspended") {
        seller = await suspendSeller(sellerId, req.user.id, rejectionReason);
      } else {
        return res.status(400).json({ error: "Invalid status" });
      }
      await storage.logAdminAction({
        adminUserId: req.user.id,
        action: `seller_${status}`,
        targetType: "seller",
        targetId: sellerId,
        metadata: { status, rejectionReason: rejectionReason || null }
      });
      res.json(seller);
    } catch (error) {
      if (error instanceof SellerApplicationError) {
        if (error.code === "NOT_FOUND") {
          return res.status(404).json({ error: error.message, code: error.code });
        }
        return res.status(400).json({ error: error.message, code: error.code });
      }
      throw error;
    }
  }));
  app2.get("/api/admin/orders", requireAuth, requireRole("admin"), asyncHandler(async (req, res) => {
    const allOrders = await storage.getOrders();
    res.json(allOrders);
  }));
  app2.get("/api/admin/audit-log", requireAuth, requireRole("admin"), asyncHandler(async (req, res) => {
    const limit = Math.min(100, Math.max(1, parseInt(q(req.query.limit) || "50") || 50));
    const offset = Math.max(0, parseInt(q(req.query.offset) || "0") || 0);
    const actions = await storage.getAdminActions({ limit, offset });
    res.json(actions);
  }));
  app2.delete("/api/admin/sellers/:id", requireAuth, requireRole("admin"), asyncHandler(async (req, res) => {
    const sellerId = p(req.params.id);
    const deleted = await storage.softDeleteSeller(sellerId);
    if (!deleted) {
      return res.status(404).json({ error: "Seller not found" });
    }
    await storage.logAdminAction({
      adminUserId: req.user.id,
      action: "soft_delete_seller",
      targetType: "seller",
      targetId: sellerId,
      metadata: { businessName: deleted.businessName }
    });
    res.json({ message: "Seller deleted" });
  }));
  app2.delete("/api/admin/orders/:id", requireAuth, requireRole("admin"), asyncHandler(async (req, res) => {
    const orderId = p(req.params.id);
    const deleted = await storage.softDeleteOrder(orderId);
    if (!deleted) {
      return res.status(404).json({ error: "Order not found" });
    }
    await storage.logAdminAction({
      adminUserId: req.user.id,
      action: "soft_delete_order",
      targetType: "order",
      targetId: orderId,
      metadata: { orderNumber: deleted.orderNumber }
    });
    res.json({ message: "Order deleted" });
  }));
}

// server/services/file-storage.ts
import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
var UPLOADS_DIR = path.resolve(process.cwd(), "uploads");
var UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
var IS_PRODUCTION = process.env.NODE_ENV === "production";
if (!IS_PRODUCTION && !process.env.VERCEL) {
  try {
    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
  } catch (err) {
    console.warn("Skipping uploads directory creation:", err);
  }
}
function safeFileId(raw) {
  const id = Array.isArray(raw) ? raw[0] : raw;
  return UUID_RE.test(id) ? id : null;
}
function registerUploadRoutes(app2) {
  app2.post("/api/uploads/request-url", (_req, res) => {
    const fileId = randomUUID();
    res.json({
      uploadURL: `/api/uploads/${fileId}`,
      // In production the real URL comes from the PUT response; client overrides this value
      objectPath: IS_PRODUCTION ? "" : `/objects/${fileId}`
    });
  });
  app2.put("/api/uploads/:fileId", async (req, res) => {
    const fileId = safeFileId(req.params.fileId);
    if (!fileId) {
      res.status(400).json({ error: "Invalid file ID" });
      return;
    }
    if (IS_PRODUCTION) {
      try {
        const { put } = await import("@vercel/blob");
        const contentType = req.headers["content-type"] || "application/octet-stream";
        const blob = await put(fileId, req, {
          access: "public",
          contentType,
          token: process.env.BLOB_READ_WRITE_TOKEN
        });
        res.json({ success: true, objectPath: blob.url });
      } catch (err) {
        console.error("Vercel Blob upload error:", err);
        if (!res.headersSent) {
          res.status(500).json({ error: "Upload failed" });
        }
      }
      return;
    }
    const filePath = path.join(UPLOADS_DIR, fileId);
    const writeStream = fs.createWriteStream(filePath);
    req.pipe(writeStream);
    writeStream.on("finish", () => {
      res.json({ success: true, objectPath: `/objects/${fileId}` });
    });
    writeStream.on("error", (err) => {
      console.error("File upload error:", err);
      if (!res.headersSent) {
        res.status(500).json({ error: "Upload failed" });
      }
    });
    req.on("error", () => {
      writeStream.destroy();
    });
  });
  app2.get("/objects/:fileId", (req, res) => {
    const fileId = safeFileId(req.params.fileId);
    if (!fileId) {
      res.status(400).json({ error: "Invalid file ID" });
      return;
    }
    if (IS_PRODUCTION) {
      res.status(404).json({ error: "File not found" });
      return;
    }
    const filePath = path.join(UPLOADS_DIR, fileId);
    if (!fs.existsSync(filePath)) {
      res.status(404).json({ error: "File not found" });
      return;
    }
    res.sendFile(filePath);
  });
}

// server/seed.ts
var initialCategories = [
  {
    name: "Handmade Jewelry",
    nameAr: "\u0645\u062C\u0648\u0647\u0631\u0627\u062A \u064A\u062F\u0648\u064A\u0629",
    slug: "jewelry",
    description: "Unique handcrafted jewelry pieces",
    icon: "Gem"
  },
  {
    name: "Pottery & Ceramics",
    nameAr: "\u0641\u062E\u0627\u0631 \u0648\u0633\u064A\u0631\u0627\u0645\u064A\u0643",
    slug: "pottery",
    description: "Traditional Lebanese pottery and ceramic art",
    icon: "UtensilsCrossed"
  },
  {
    name: "Textiles & Weaving",
    nameAr: "\u0645\u0646\u0633\u0648\u062C\u0627\u062A \u0648\u0646\u0633\u064A\u062C",
    slug: "textiles",
    description: "Hand-woven textiles and fabrics",
    icon: "Shirt"
  },
  {
    name: "Home Decor",
    nameAr: "\u062F\u064A\u0643\u0648\u0631 \u0645\u0646\u0632\u0644\u064A",
    slug: "home-decor",
    description: "Handmade decorative items for the home",
    icon: "Home"
  },
  {
    name: "Art & Paintings",
    nameAr: "\u0641\u0646 \u0648\u0644\u0648\u062D\u0627\u062A",
    slug: "art",
    description: "Original artwork and paintings",
    icon: "Palette"
  },
  {
    name: "Leather Goods",
    nameAr: "\u0645\u0646\u062A\u062C\u0627\u062A \u062C\u0644\u062F\u064A\u0629",
    slug: "leather",
    description: "Handcrafted leather products",
    icon: "Briefcase"
  },
  {
    name: "Woodwork",
    nameAr: "\u0623\u0639\u0645\u0627\u0644 \u062E\u0634\u0628\u064A\u0629",
    slug: "woodwork",
    description: "Traditional wood crafts and furniture",
    icon: "TreePine"
  },
  {
    name: "Glass Art",
    nameAr: "\u0641\u0646 \u0627\u0644\u0632\u062C\u0627\u062C",
    slug: "glass-art",
    description: "Handblown and stained glass art",
    icon: "Wine"
  }
];
async function seedRoles() {
  await storage.ensureRole("buyer", "Standard buyer account");
  await storage.ensureRole("seller", "Approved seller account");
  await storage.ensureRole("admin", "Platform administrator");
}
async function seedDatabase() {
  try {
    await seedRoles();
    const existingCategories = await db.select().from(categories);
    if (existingCategories.length === 0) {
      console.log("Seeding categories...");
      await db.insert(categories).values(initialCategories);
      console.log("Categories seeded successfully!");
    } else {
      console.log("Categories already exist, skipping seed.");
    }
  } catch (error) {
    console.error("Error seeding database:", error);
    throw error;
  }
}
if (process.argv[1]?.endsWith("seed.ts") || process.argv[1]?.endsWith("seed.js")) {
  seedDatabase().then(() => {
    console.log("Seed complete.");
    process.exit(0);
  }).catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
}

// server/seed-demo.ts
import bcrypt2 from "bcryptjs";
import { and as and4, eq as eq5, inArray, like } from "drizzle-orm";
var DEMO_SELLERS = [
  {
    email: "byblos.jewelry@souqartisan.lb",
    firstName: "Nadia",
    lastName: "Khoury",
    businessName: "Byblos Silver & Gold",
    businessNameAr: "\u0627\u0644\u0645\u062C\u0648\u0647\u0631\u0627\u062A \u0627\u0644\u062C\u0628\u064A\u0644\u064A\u0629",
    bio: "Third-generation goldsmiths crafting 925 sterling silver filigree, hammered cuffs, and Mediterranean gemstone heirloom jewelry in the historic souk of Jbeil.",
    phone: "+961 9 540 218",
    location: "Byblos (Jbeil), Mount Lebanon",
    deliveryAreas: ["Beirut", "Jbeil", "Batroun", "Jounieh", "Mount Lebanon"],
    profileImage: "/images/artisans/workshop-jewelry.jpg",
    coverImage: "/images/products/jewelry-necklace.jpg",
    status: "approved"
  },
  {
    email: "rashaya.pottery@souqartisan.lb",
    firstName: "Karim",
    lastName: "Haddad",
    businessName: "Rashaya Heritage Pottery",
    businessNameAr: "\u0641\u062E\u0627\u0631 \u0631\u0627\u0634\u064A\u0627 \u0627\u0644\u062A\u0631\u0627\u062B\u064A",
    bio: "Hand-thrown stoneware bowls, terracotta amphorae, and traditional mineral-glazed ceramics fired in small batches in the Bekaa highlands.",
    phone: "+961 8 590 412",
    location: "Rashaya, Bekaa",
    deliveryAreas: ["Beirut", "Zahle", "Rashaya", "Chouf", "Saida"],
    profileImage: "/images/artisans/workshop-pottery.jpg",
    coverImage: "/images/products/pottery-bowl.jpg",
    status: "approved"
  },
  {
    email: "chouf.textiles@souqartisan.lb",
    firstName: "Layla",
    lastName: "Joumaa",
    businessName: "Chouf Silk & Loom",
    businessNameAr: "\u062D\u0631\u064A\u0631 \u0627\u0644\u0634\u0648\u0641 \u0648\u0627\u0644\u0646\u0648\u0644",
    bio: "Traditional wooden-loom weaving, hand-embroidered table runners, and natural-dyed kilim cushions crafted in Deir el Qamar.",
    phone: "+961 5 501 874",
    location: "Deir el Qamar, Chouf",
    deliveryAreas: ["Beirut", "Chouf", "Aley", "Mount Lebanon", "Saida"],
    profileImage: "/images/artisans/workshop-weaving.jpg",
    coverImage: "/images/products/textiles-weave.jpg",
    status: "approved"
  },
  {
    email: "sidon.decor@souqartisan.lb",
    firstName: "Tarek",
    lastName: "Bizri",
    businessName: "Sidon Brass & Inlay",
    businessNameAr: "\u0646\u062D\u0627\u0633 \u0648\u0635\u062F\u0641 \u0635\u064A\u062F\u0627",
    bio: "Master artisans preserving Levantine pierced brass lanterns, tin-lined hammered copper cezves, and geometric walnut marquetry.",
    phone: "+961 7 723 190",
    location: "Old Souk, Saida",
    deliveryAreas: ["Saida", "Beirut", "Tyre", "Nabatieh", "Mount Lebanon"],
    profileImage: "/images/artisans/workshop-copper.jpg",
    coverImage: "/images/products/homedecor-lantern.jpg",
    status: "approved"
  },
  {
    email: "beirut.art@souqartisan.lb",
    firstName: "Mira",
    lastName: "Nassar",
    businessName: "Mar Mikhael Atelier",
    businessNameAr: "\u0645\u0631\u0633\u0645 \u0645\u0627\u0631 \u0645\u062E\u0627\u064A\u0644",
    bio: "Museum-grade archival canvas editions, original oil paintings, and heritage coastal studies celebrating Lebanon's cedars and Beirut skylines.",
    phone: "+961 1 562 930",
    location: "Mar Mikhael, Beirut",
    deliveryAreas: ["Beirut", "Jounieh", "Jbeil", "Batroun", "Tripoli"],
    profileImage: "/images/products/art-beirut.jpg",
    coverImage: "/images/products/art-cedars.jpg",
    status: "approved"
  },
  {
    email: "tripoli.craft@souqartisan.lb",
    firstName: "Rami",
    lastName: "Sabbagh",
    businessName: "Tripoli Saddle & Olive",
    businessNameAr: "\u062C\u0644\u062F\u064A\u0627\u062A \u0648\u062E\u0634\u0628 \u0637\u0631\u0627\u0628\u0644\u0633",
    bio: "Sustainably pruned northern Lebanese olive wood serving boards, carved mortars, and vegetable-tanned leather goods from El Mina.",
    phone: "+961 6 614 385",
    location: "El Mina, Tripoli",
    deliveryAreas: ["Tripoli", "Batroun", "Jbeil", "Beirut", "Koura"],
    profileImage: "/images/artisans/workshop-wood.jpg",
    coverImage: "/images/products/woodwork-olive.jpg",
    status: "approved"
  },
  {
    email: "sarafand.glass@souqartisan.lb",
    firstName: "Hassan",
    lastName: "Khalife",
    businessName: "Sarafand Blown Glass",
    businessNameAr: "\u0632\u062C\u0627\u062C \u0627\u0644\u0635\u0631\u0641\u0646\u062F \u0627\u0644\u064A\u062F\u0648\u064A",
    bio: "Keeping the 2,000-year-old Phoenician free-blown glassmaking craft alive using recycled Mediterranean glass and hand-cut mosaic lamps.",
    phone: "+961 7 440 721",
    location: "Sarafand, South Lebanon",
    deliveryAreas: ["Saida", "Tyre", "Beirut", "Mount Lebanon"],
    profileImage: "/images/artisans/workshop-glass.jpg",
    coverImage: "/images/products/glass-lantern.jpg",
    status: "approved"
  },
  {
    email: "baalbek.calligraphy@souqartisan.lb",
    firstName: "Ziad",
    lastName: "Al-Moussawi",
    businessName: "Baalbek Calligraphy & Mosaic",
    businessNameAr: "\u062E\u0637 \u0648\u0641\u0633\u064A\u0641\u0633\u0627\u0621 \u0628\u0639\u0644\u0628\u0643",
    bio: "Classical Thuluth Arabic calligraphy panels gilded with gold ink alongside hand-set Levantine stone mosaic wall art.",
    phone: "+961 8 371 204",
    location: "Baalbek, Bekaa",
    deliveryAreas: ["Baalbek", "Zahle", "Beirut", "Mount Lebanon"],
    profileImage: "/images/products/art-calligraphy.jpg",
    coverImage: "/images/products/art-mosaic.jpg",
    status: "approved"
  },
  {
    email: "zahle.ceramics@souqartisan.lb",
    firstName: "Rana",
    lastName: "Maalouf",
    businessName: "Zahle Stoneware Studio",
    businessNameAr: "\u0627\u0633\u062A\u0648\u062F\u064A\u0648 \u0632\u062D\u0644\u0629 \u0644\u0644\u062E\u0632\u0641",
    bio: "Modern artisan ceramic tableware, reactive-glaze espresso mugs, and wheel-thrown serving bowls fired to 1,240\xB0C for daily durability.",
    phone: "+961 8 805 631",
    location: "Zahle, Bekaa",
    deliveryAreas: ["Zahle", "Chtaura", "Beirut", "Baabda", "Jounieh"],
    profileImage: "/images/products/pottery-mug.jpg",
    coverImage: "/images/products/pottery-pitcher.jpg",
    status: "approved"
  },
  {
    email: "hamra.leather@souqartisan.lb",
    firstName: "Samer",
    lastName: "Darwish",
    businessName: "Hamra Heritage Leather",
    businessNameAr: "\u062C\u0644\u062F\u064A\u0627\u062A \u0627\u0644\u062D\u0645\u0631\u0627 \u0627\u0644\u062A\u0631\u0627\u062B\u064A\u0629",
    bio: "100% full-grain cowhide messenger satchels, structured everyday totes, bifold wallets, and hand-stitched travel journals.",
    phone: "+961 1 348 912",
    location: "Hamra, Beirut",
    deliveryAreas: ["Beirut", "Metn", "Baabda", "Jounieh", "Saida"],
    profileImage: "/images/artisans/workshop-leather.jpg",
    coverImage: "/images/products/leather-tote.jpg",
    status: "approved"
  },
  {
    email: "batroun.botanicals@souqartisan.lb",
    firstName: "Yara",
    lastName: "Salameh",
    businessName: "Batroun Beeswax & Wood",
    businessNameAr: "\u0634\u0645\u0639 \u0648\u062E\u0634\u0628 \u0627\u0644\u0628\u062A\u0631\u0648\u0646",
    bio: "Hand-poured mountain beeswax candles and carved olive wood home accents crafted in small seasonal batches in Batroun.",
    phone: "+961 6 742 119",
    location: "Batroun, North Lebanon",
    deliveryAreas: ["Batroun", "Jbeil", "Tripoli", "Beirut"],
    profileImage: "/images/artisans/workshop-wood.jpg",
    coverImage: "/images/products/woodwork-olive.jpg",
    status: "pending"
  },
  {
    email: "tyre.crafts@souqartisan.lb",
    firstName: "Salma",
    lastName: "Fakih",
    businessName: "Tyre Harbor Loom",
    businessNameAr: "\u0646\u0648\u0644 \u0645\u0631\u0641\u0623 \u0635\u0648\u0631",
    bio: "Coastal organic cotton throws, hand-dyed shawls, and artisanal home textiles woven in Tyre's historic quarter.",
    phone: "+961 7 740 882",
    location: "Tyre (Sour), South Lebanon",
    deliveryAreas: ["Tyre", "Saida", "Beirut"],
    profileImage: "/images/artisans/workshop-weaving.jpg",
    coverImage: "/images/products/textiles-scarf.jpg",
    status: "pending"
  }
];
var DEMO_PRODUCTS = [
  // Jewelry (4)
  {
    sellerEmail: "byblos.jewelry@souqartisan.lb",
    categorySlug: "jewelry",
    name: "Byblos 18K Gold-Plated Moonstone Drop Earrings",
    nameAr: "\u0623\u0642\u0631\u0627\u0637 \u062C\u0628\u064A\u0644 \u0645\u0637\u0644\u064A\u0629 \u0628\u0627\u0644\u0630\u0647\u0628 \u0639\u064A\u0627\u0631 \u0661\u0668 \u0628\u062D\u062C\u0631 \u0627\u0644\u0642\u0645\u0631",
    description: "Hand-forged 925 sterling silver plated in 18k gold with twisted rope bezels and natural oval moonstone cabochons.\n\u2022 Dimensions: 3.4 cm drop \xD7 1.2 cm width\n\u2022 Materials: 925 Sterling Silver, 18K Gold Vermeil, Natural Moonstone\n\u2022 Closure: Hypoallergenic French hook",
    descriptionAr: "\u0623\u0642\u0631\u0627\u0637 \u0645\u0635\u0646\u0648\u0639\u0629 \u064A\u062F\u0648\u064A\u0627\u064B \u0645\u0646 \u0627\u0644\u0641\u0636\u0629 \u0627\u0644\u0625\u0633\u062A\u0631\u0644\u064A\u0646\u064A\u0629 \u0669\u0662\u0665 \u0627\u0644\u0645\u0637\u0644\u064A\u0629 \u0628\u0627\u0644\u0630\u0647\u0628 \u0639\u064A\u0627\u0631 \u0661\u0668 \u0645\u0639 \u0623\u062D\u062C\u0627\u0631 \u0642\u0645\u0631 \u0637\u0628\u064A\u0639\u064A\u0629 \u0641\u064A \u0645\u0634\u063A\u0644\u0646\u0627 \u0641\u064A \u062C\u0628\u064A\u0644.",
    priceUsd: "78.00",
    images: ["/images/products/jewelry-necklace.jpg", "/images/products/jewelry-earrings.jpg"],
    isFeatured: true
  },
  {
    sellerEmail: "byblos.jewelry@souqartisan.lb",
    categorySlug: "jewelry",
    name: "925 Sterling Silver & Turquoise Hammered Bezel Ring",
    nameAr: "\u062E\u0627\u062A\u0645 \u0641\u0636\u0629 \u0669\u0662\u0665 \u0645\u0637\u0631\u0648\u0642 \u064A\u062F\u0648\u064A\u0627\u064B \u0628\u062D\u062C\u0631 \u0627\u0644\u0641\u064A\u0631\u0648\u0632",
    description: "Authenticated 925 sterling silver band featuring hand-hammered texture and a polished Mediterranean turquoise stone in a raised bezel setting.\n\u2022 Material: Solid 925 Sterling Silver (stamped)\n\u2022 Stone: Natural Turquoise Cabochon (14 mm)\n\u2022 Finish: Satin brushed band with mirror-polished bezel",
    descriptionAr: "\u062E\u0627\u062A\u0645 \u0645\u0646 \u0627\u0644\u0641\u0636\u0629 \u0627\u0644\u0625\u0633\u062A\u0631\u0644\u064A\u0646\u064A\u0629 \u0639\u064A\u0627\u0631 \u0669\u0662\u0665 \u0628\u0646\u0642\u0634\u0629 \u0645\u0637\u0631\u0648\u0642\u0629 \u064A\u062F\u0648\u064A\u0627\u064B \u0648\u062D\u062C\u0631 \u0641\u064A\u0631\u0648\u0632 \u0637\u0628\u064A\u0639\u064A.",
    priceUsd: "64.00",
    images: ["/images/products/jewelry-ring.jpg"],
    isFeatured: false
  },
  {
    sellerEmail: "byblos.jewelry@souqartisan.lb",
    categorySlug: "jewelry",
    name: "Freshwater Pearl & Blue Quartz Cascade Earrings",
    nameAr: "\u0623\u0642\u0631\u0627\u0637 \u0627\u0644\u0644\u0624\u0644\u0624 \u0627\u0644\u0637\u0628\u064A\u0639\u064A \u0648\u0627\u0644\u0643\u0648\u0627\u0631\u062A\u0632 \u0627\u0644\u0623\u0632\u0631\u0642 \u0627\u0644\u0645\u062A\u062F\u0644\u064A\u0629",
    description: "Delicate hand-wrapped freshwater pearls paired with faceted deep-blue quartz teardrops suspended on fine gold-filled chains.\n\u2022 Drop Length: 5.5 cm (2.16 in)\n\u2022 Materials: 14K Gold-Filled wire, Freshwater Pearls, Faceted Hydro Quartz\n\u2022 Packaging: Presented in a velvet gift box",
    descriptionAr: "\u0623\u0642\u0631\u0627\u0637 \u0645\u062A\u062F\u0644\u064A\u0629 \u0645\u0646 \u0627\u0644\u0644\u0624\u0644\u0624 \u0627\u0644\u0637\u0628\u064A\u0639\u064A \u0648\u0627\u0644\u0643\u0631\u064A\u0633\u062A\u0627\u0644 \u0627\u0644\u0623\u0632\u0631\u0642 \u0645\u0634\u063A\u0648\u0644\u0629 \u064A\u062F\u0648\u064A\u0627\u064B \u0628\u0639\u0646\u0627\u064A\u0629 \u0641\u0627\u0626\u0642\u0629.",
    priceUsd: "92.00",
    images: ["/images/products/jewelry-earrings.jpg"],
    isFeatured: false
  },
  {
    sellerEmail: "byblos.jewelry@souqartisan.lb",
    categorySlug: "jewelry",
    name: "Artisan Silver Filigree & Opal Pendant Necklace",
    nameAr: "\u0642\u0644\u0627\u062F\u0629 \u0641\u0636\u0629 \u0641\u064A\u0644\u064A\u063A\u0631\u064A \u064A\u062F\u0648\u064A\u0629 \u0645\u0631\u0635\u0639\u0629 \u0628\u0627\u0644\u0623\u0648\u0628\u0627\u0644",
    description: "Intricate hand-pierced 925 sterling silver filigree pendant inlaid with iridescent fire opal on a heavy twisted rope chain.\n\u2022 Chain Length: 45 cm (18 in) twisted rope\n\u2022 Pendant Size: 2.8 cm \xD7 2.0 cm\n\u2022 Craftsmanship: Hand-cut silver filigree, oxidized antique recess",
    descriptionAr: "\u0642\u0644\u0627\u062F\u0629 \u0645\u0646 \u0627\u0644\u0641\u0636\u0629 \u0627\u0644\u0625\u0633\u062A\u0631\u0644\u064A\u0646\u064A\u0629 \u0627\u0644\u0645\u0634\u063A\u0648\u0644\u0629 \u064A\u062F\u0648\u064A\u0627\u064B \u0628\u0641\u0646 \u0627\u0644\u0641\u064A\u0644\u064A\u063A\u0631\u064A \u0648\u0645\u0631\u0635\u0639\u0629 \u0628\u062D\u062C\u0631 \u0627\u0644\u0623\u0648\u0628\u0627\u0644.",
    priceUsd: "88.00",
    images: ["/images/products/jewelry-pendant-silver.jpg"],
    isFeatured: true
  },
  // Pottery & Ceramics (4)
  {
    sellerEmail: "rashaya.pottery@souqartisan.lb",
    categorySlug: "pottery",
    name: "Hand-Painted Heritage Glazed Ceramic Serving Bowl",
    nameAr: "\u0648\u0639\u0627\u0621 \u062A\u0642\u062F\u064A\u0645 \u062E\u0632\u0641\u064A \u062A\u0631\u0627\u062B\u064A \u0645\u0631\u0633\u0648\u0645 \u064A\u062F\u0648\u064A\u0627\u064B",
    description: "Wheel-thrown stoneware serving bowl hand-painted in warm ochre, cobalt, and emerald mineral glazes inspired by Levantine storytelling pottery.\n\u2022 Dimensions: 23 cm diameter \xD7 9 cm height (9 in \xD7 3.5 in)\n\u2022 Material: High-fired Lead-Free Stoneware\n\u2022 Care: Food-safe glaze; hand-wash recommended",
    descriptionAr: "\u0648\u0639\u0627\u0621 \u062A\u0642\u062F\u064A\u0645 \u0645\u0646 \u0627\u0644\u0641\u062E\u0627\u0631 \u0627\u0644\u0645\u0634\u063A\u0648\u0644 \u0639\u0644\u0649 \u0627\u0644\u062F\u0648\u0644\u0627\u0628 \u0648\u0627\u0644\u0645\u0631\u0633\u0648\u0645 \u064A\u062F\u0648\u064A\u0627\u064B \u0628\u0623\u0644\u0648\u0627\u0646 \u0645\u0639\u062F\u0646\u064A\u0629 \u062F\u0627\u0641\u0626\u0629.",
    priceUsd: "48.00",
    images: ["/images/products/pottery-bowl.jpg"],
    isFeatured: true
  },
  {
    sellerEmail: "rashaya.pottery@souqartisan.lb",
    categorySlug: "pottery",
    name: "Incised Terracotta Mountain Amphora Vessel",
    nameAr: "\u062C\u0631\u0629 \u0641\u062E\u0627\u0631\u064A\u0629 \u062A\u0642\u0644\u064A\u062F\u064A\u0629 \u0645\u0646 \u0637\u064A\u0646 \u0631\u0627\u0634\u064A\u0627",
    description: "Authentic hand-coiled terracotta vessel featuring hand-carved geometric diamond bands, kiln-fired for natural earthy texture.\n\u2022 Dimensions: 24 cm height \xD7 19 cm diameter\n\u2022 Material: Natural Bekaa Red Terracotta Clay\n\u2022 Use: Ideal for dried olive branches or rustic shelf display",
    descriptionAr: "\u062C\u0631\u0629 \u0637\u064A\u0646\u064A\u0629 \u0645\u0635\u0646\u0648\u0639\u0629 \u064A\u062F\u0648\u064A\u0627\u064B \u0628\u0632\u062E\u0627\u0631\u0641 \u0647\u0646\u062F\u0633\u064A\u0629 \u0645\u062D\u0641\u0648\u0631\u0629 \u0648\u0645\u0634\u0648\u064A\u0629 \u0641\u064A \u0623\u0641\u0631\u0627\u0646 \u0631\u0627\u0634\u064A\u0627 \u0627\u0644\u062A\u0642\u0644\u064A\u062F\u064A\u0629.",
    priceUsd: "68.00",
    images: ["/images/products/pottery-amphora.jpg"],
    isFeatured: false
  },
  {
    sellerEmail: "zahle.ceramics@souqartisan.lb",
    categorySlug: "pottery",
    name: "Handcrafted Starburst Ceramic Mug Set (Set of 4)",
    nameAr: "\u0637\u0642\u0645 \u0623\u0643\u0648\u0627\u0628 \u062E\u0632\u0641\u064A\u0629 \u064A\u062F\u0648\u064A\u0629 \u0628\u0646\u0642\u0634\u0629 \u0627\u0644\u0646\u062C\u0645\u0629 (\u0664 \u0642\u0637\u0639)",
    description: "Set of 4 wheel-thrown stoneware coffee mugs finished in vibrant crimson gloss glaze with hand-carved ivory starburst motifs.\n\u2022 Capacity: 300 ml (10 oz) per mug\n\u2022 Dimensions: 9 cm height \xD7 8.5 cm rim\n\u2022 Care: Microwave and top-rack dishwasher safe",
    descriptionAr: "\u0637\u0642\u0645 \u0645\u0646 \u0664 \u0623\u0643\u0648\u0627\u0628 \u062E\u0632\u0641\u064A\u0629 \u0645\u0635\u0646\u0648\u0639\u0629 \u064A\u062F\u0648\u064A\u0627\u064B \u0628\u062A\u0632\u062C\u064A\u062C \u0623\u062D\u0645\u0631 \u0644\u0627\u0645\u0639 \u0648\u0632\u062E\u0627\u0631\u0641 \u0646\u062C\u0645\u064A\u0629 \u0645\u062D\u0641\u0648\u0631\u0629.",
    priceUsd: "72.00",
    images: ["/images/products/pottery-mug.jpg"],
    isFeatured: false
  },
  {
    sellerEmail: "zahle.ceramics@souqartisan.lb",
    categorySlug: "pottery",
    name: "Glazed Relief Decorative Ceramic Amphora Jar",
    nameAr: "\u0645\u0632\u0647\u0631\u064A\u0629 \u062E\u0632\u0641\u064A\u0629 \u0645\u0632\u062C\u062C\u0629 \u0628\u0646\u0642\u0648\u0634 \u0628\u0627\u0631\u0632\u0629",
    description: "Collector-grade ceramic vessel finished with layered mineral glazes and delicate raised relief motifs for entryway or dining centerpiece display.\n\u2022 Dimensions: 34 cm height \xD7 22 cm diameter\n\u2022 Material: Kiln-fired Stoneware with Mineral Glaze\n\u2022 Finish: Hand-burnished satin heritage patina",
    descriptionAr: "\u062A\u062D\u0641\u0629 \u062E\u0632\u0641\u064A\u0629 \u0641\u0627\u062E\u0631\u0629 \u0645\u0632\u064A\u0646\u0629 \u0628\u0646\u0642\u0648\u0634 \u0628\u0627\u0631\u0632\u0629 \u0648\u062A\u0632\u062C\u064A\u062C \u0645\u062A\u0639\u062F\u062F \u0627\u0644\u0637\u0628\u0642\u0627\u062A \u0644\u062F\u064A\u0643\u0648\u0631 \u0627\u0644\u0645\u0646\u0632\u0644.",
    priceUsd: "115.00",
    images: ["/images/products/pottery-pitcher.jpg"],
    isFeatured: false
  },
  // Textiles & Weaving (4)
  {
    sellerEmail: "chouf.textiles@souqartisan.lb",
    categorySlug: "textiles",
    name: "Chouf Hand-Loomed Striped Woven Tapestry Runner",
    nameAr: "\u0646\u0633\u064A\u062C \u0634\u0648\u0641 \u0627\u0644\u064A\u062F\u0648\u064A \u0627\u0644\u0645\u062E\u0637\u0637 \u0628\u0627\u0644\u0623\u0644\u0648\u0627\u0646 \u0627\u0644\u062A\u0631\u0627\u062B\u064A\u0629",
    description: "Tightly woven on a traditional wooden treadle loom using 100% organic cotton and wool yarns accented with fine floral motif bands.\n\u2022 Dimensions: 35 cm \xD7 190 cm (14 in \xD7 75 in)\n\u2022 Material: 100% Natural Organic Cotton & Wool\n\u2022 Care: Spot-clean or gentle cold hand-wash; line dry",
    descriptionAr: "\u0645\u0646\u0633\u0648\u062C \u064A\u062F\u0648\u064A\u0627\u064B \u0639\u0644\u0649 \u0627\u0644\u0646\u0648\u0644 \u0627\u0644\u062E\u0634\u0628\u064A \u0627\u0644\u062A\u0642\u0644\u064A\u062F\u064A \u0645\u0646 \u0627\u0644\u0642\u0637\u0646 \u0648\u0627\u0644\u0635\u0648\u0641 \u0627\u0644\u0637\u0628\u064A\u0639\u064A \u0628\u0632\u062E\u0627\u0631\u0641 \u0646\u0628\u0627\u062A\u064A\u0629 \u062F\u0642\u064A\u0642\u0629.",
    priceUsd: "85.00",
    images: ["/images/products/textiles-weave.jpg", "/images/artisans/workshop-weaving.jpg"],
    isFeatured: true
  },
  {
    sellerEmail: "chouf.textiles@souqartisan.lb",
    categorySlug: "textiles",
    name: "Crimson & Gold Botanical Embroidered Table Runner",
    nameAr: "\u0645\u0641\u0631\u0634 \u0637\u0627\u0648\u0644\u0629 \u0645\u0637\u0631\u0632 \u064A\u062F\u0648\u064A\u0627\u064B \u0628\u062E\u064A\u0648\u0637 \u0627\u0644\u062D\u0631\u064A\u0631 \u0648\u0627\u0644\u0630\u0647\u0628",
    description: "Rich crimson woven textile embellished with traditional couched silk and metallic-gold vine embroidery by Chouf needlework artisans.\n\u2022 Dimensions: 36 cm \xD7 180 cm (14 in \xD7 71 in)\n\u2022 Material: Woven Linen-Cotton blend with Silk Embroidery\n\u2022 Care: Dry clean or gentle cold hand-wash",
    descriptionAr: "\u0645\u0641\u0631\u0634 \u0637\u0627\u0648\u0644\u0629 \u0641\u0627\u062E\u0631 \u0628\u0627\u0644\u0644\u0648\u0646 \u0627\u0644\u0642\u0631\u0645\u0632\u064A \u0645\u0637\u0631\u0632 \u064A\u062F\u0648\u064A\u0627\u064B \u0628\u0632\u062E\u0627\u0631\u0641 \u0623\u0648\u0631\u0627\u0642 \u0627\u0644\u0639\u0646\u0628 \u0648\u0627\u0644\u062E\u064A\u0648\u0637 \u0627\u0644\u0630\u0647\u0628\u064A\u0629.",
    priceUsd: "74.00",
    images: ["/images/products/textiles-embroidery.jpg"],
    isFeatured: false
  },
  {
    sellerEmail: "chouf.textiles@souqartisan.lb",
    categorySlug: "textiles",
    name: "Handwoven Heritage Kilim Lumbar Cushion Trio",
    nameAr: "\u0637\u0642\u0645 \u0648\u0633\u0627\u0626\u062F \u0643\u0644\u064A\u0645 \u0645\u0646\u0633\u0648\u062C\u0629 \u064A\u062F\u0648\u064A\u0627\u064B (\u0663 \u0642\u0637\u0639)",
    description: "Hand-loomed wool and cotton kilim pillow covers featuring traditional Levantine geometric stripes and natural undyed ivory wool.\n\u2022 Dimensions: 30 cm \xD7 50 cm (12 in \xD7 20 in) lumbar\n\u2022 Material: Handwoven Wool & Heavy Cotton Canvas backing\n\u2022 Closure: Concealed brass zipper",
    descriptionAr: "\u0623\u063A\u0637\u064A\u0629 \u0648\u0633\u0627\u0626\u062F \u0643\u0644\u064A\u0645 \u0645\u0646\u0633\u0648\u062C\u0629 \u064A\u062F\u0648\u064A\u0627\u064B \u0645\u0646 \u0627\u0644\u0635\u0648\u0641 \u0648\u0627\u0644\u0642\u0637\u0646 \u0627\u0644\u0637\u0628\u064A\u0639\u064A \u0628\u0623\u0646\u0645\u0627\u0637 \u0647\u0646\u062F\u0633\u064A\u0629 \u062A\u0631\u0627\u062B\u064A\u0629.",
    priceUsd: "96.00",
    images: ["/images/products/textiles-cushion.jpg"],
    isFeatured: false
  },
  {
    sellerEmail: "chouf.textiles@souqartisan.lb",
    categorySlug: "textiles",
    name: "Artisan Hand-Loomed Magenta & Ivory Silk Shawl",
    nameAr: "\u0634\u0627\u0644 \u062D\u0631\u064A\u0631\u064A \u0645\u0646\u0633\u0648\u062C \u064A\u062F\u0648\u064A\u0627\u064B \u0628\u0627\u0644\u0644\u0648\u0646 \u0627\u0644\u0623\u0631\u062C\u0648\u0627\u0646\u064A \u0648\u0627\u0644\u0639\u0627\u062C\u064A",
    description: "Lightweight hand-loomed mulberry silk and fine cotton wrap decorated with traditional diamond medallions and hand-knotted fringe.\n\u2022 Dimensions: 65 cm \xD7 205 cm (25 in \xD7 80 in)\n\u2022 Material: 60% Hand-spun Silk, 40% Combed Cotton\n\u2022 Weight: 210 g \u2014 breathable year-round drape",
    descriptionAr: "\u0634\u0627\u0644 \u062E\u0641\u064A\u0641 \u0645\u0646\u0633\u0648\u062C \u064A\u062F\u0648\u064A\u0627\u064B \u0645\u0646 \u0627\u0644\u062D\u0631\u064A\u0631 \u0648\u0627\u0644\u0642\u0637\u0646 \u0627\u0644\u0641\u0627\u062E\u0631 \u0628\u0632\u062E\u0627\u0631\u0641 \u0647\u0646\u062F\u0633\u064A\u0629 \u062A\u0642\u0644\u064A\u062F\u064A\u0629.",
    priceUsd: "62.00",
    images: ["/images/products/textiles-scarf.jpg"],
    isFeatured: false
  },
  // Home Decor (3)
  {
    sellerEmail: "sidon.decor@souqartisan.lb",
    categorySlug: "home-decor",
    name: "Sidon Hand-Pierced Brass Hanging Geometric Lantern",
    nameAr: "\u0641\u0627\u0646\u0648\u0633 \u0635\u064A\u062F\u0627 \u0627\u0644\u0646\u062D\u0627\u0633\u064A \u0627\u0644\u0645\u062E\u0631\u0645 \u064A\u062F\u0648\u064A\u0627\u064B",
    description: "Hand-pierced solid brass hanging lantern that projects intricate starlight shadow patterns across walls, patios, and living rooms.\n\u2022 Dimensions: 32 cm height \xD7 18 cm diameter (12.6 in \xD7 7 in)\n\u2022 Material: Solid Hand-Perforated Brass with Antique Patina\n\u2022 Compatibility: Includes hanging chain; fits E14 LED bulb or tealight",
    descriptionAr: "\u0641\u0627\u0646\u0648\u0633 \u0646\u062D\u0627\u0633\u064A \u0645\u062E\u0631\u0645 \u064A\u062F\u0648\u064A\u0627\u064B \u0641\u064A \u0623\u0633\u0648\u0627\u0642 \u0635\u064A\u062F\u0627 \u0627\u0644\u0642\u062F\u064A\u0645\u0629 \u064A\u0646\u0634\u0631 \u0623\u0646\u0645\u0627\u0637\u0627\u064B \u0636\u0648\u0626\u064A\u0629 \u0633\u0627\u062D\u0631\u0629 \u0641\u064A \u0627\u0644\u0645\u0633\u0627\u0621.",
    priceUsd: "110.00",
    images: ["/images/products/homedecor-lantern.jpg"],
    isFeatured: true
  },
  {
    sellerEmail: "sidon.decor@souqartisan.lb",
    categorySlug: "home-decor",
    name: "Hand-Hammered Solid Copper Lebanese Rakweh (Cezve)",
    nameAr: "\u0631\u0643\u0648\u0629 \u0642\u0647\u0648\u0629 \u0646\u062D\u0627\u0633\u064A\u0629 \u0645\u0637\u0631\u0648\u0642\u0629 \u064A\u062F\u0648\u064A\u0627\u064B (\u0664-\u0665 \u0641\u0646\u0627\u062C\u064A\u0646)",
    description: "Artisan-forged heavy-gauge hammered solid copper coffee pot lined with food-safe pure tin (kalai) and fitted with a pierced brass handle.\n\u2022 Capacity: 350 ml / 12 oz (serves 4\u20135 Arabic coffee cups)\n\u2022 Material: 1.5 mm Solid Hammered Copper, Pure Tin Lining, Cast Brass Handle\n\u2022 Compatibility: Gas, electric, and ceramic stovetops; hand-wash only",
    descriptionAr: "\u0631\u0643\u0648\u0629 \u0642\u0647\u0648\u0629 \u0639\u0631\u0628\u064A\u0629 \u062A\u0642\u0644\u064A\u062F\u064A\u0629 \u0645\u0646 \u0627\u0644\u0646\u062D\u0627\u0633 \u0627\u0644\u0645\u0637\u0631\u0648\u0642 \u064A\u062F\u0648\u064A\u0627\u064B \u0648\u0645\u0637\u0644\u064A\u0629 \u0628\u0627\u0644\u0642\u0635\u062F\u064A\u0631 \u0627\u0644\u0635\u062D\u064A \u0645\u0639 \u0645\u0642\u0628\u0636 \u0645\u0632\u062E\u0631\u0641.",
    priceUsd: "44.00",
    images: ["/images/products/homedecor-copper.jpg"],
    isFeatured: true
  },
  {
    sellerEmail: "sidon.decor@souqartisan.lb",
    categorySlug: "home-decor",
    name: "Walnut & Marquetry Keepsake Jewelry Box",
    nameAr: "\u0635\u0646\u062F\u0648\u0642 \u0645\u062C\u0648\u0647\u0631\u0627\u062A \u062E\u0634\u0628\u064A \u0645\u0637\u0639\u0645 \u0628\u0627\u0644\u0632\u062E\u0627\u0631\u0641 \u0627\u0644\u0647\u0646\u062F\u0633\u064A\u0629",
    description: "Handcrafted solid walnut and fruitwood keepsake box featuring fine geometric diamond marquetry and a soft velvet-lined interior.\n\u2022 Dimensions: 22 cm \xD7 14 cm \xD7 8 cm (8.7 in \xD7 5.5 in \xD7 3.1 in)\n\u2022 Material: Seasoned Walnut & Natural Wood Marquetry\n\u2022 Finish: Hand-rubbed natural beeswax polish",
    descriptionAr: "\u0635\u0646\u062F\u0648\u0642 \u062E\u0634\u0628\u064A \u0641\u0627\u062E\u0631 \u0645\u0635\u0646\u0648\u0639 \u064A\u062F\u0648\u064A\u0627\u064B \u0645\u0646 \u062E\u0634\u0628 \u0627\u0644\u062C\u0648\u0632 \u0648\u0645\u0637\u0639\u0645 \u0628\u0623\u0646\u0645\u0627\u0637 \u0647\u0646\u062F\u0633\u064A\u0629 \u0644\u062D\u0641\u0638 \u0627\u0644\u0645\u062C\u0648\u0647\u0631\u0627\u062A.",
    priceUsd: "65.00",
    images: ["/images/products/homedecor-inlay.jpg"],
    isFeatured: false
  },
  // Art & Paintings (4)
  {
    sellerEmail: "beirut.art@souqartisan.lb",
    categorySlug: "art",
    name: "Pilgrimage to the Cedars \u2014 Archival Canvas Edition",
    nameAr: "\u0644\u0648\u062D\u0629 \u0623\u0631\u0632 \u0644\u0628\u0646\u0627\u0646 \u0627\u0644\u062A\u0631\u0627\u062B\u064A\u0629 \u2014 \u0637\u0628\u0639\u0629 \u0641\u0646\u064A\u0629 \u0645\u0624\u0637\u0631\u0629",
    description: "Museum-grade gicl\xE9e archival canvas edition celebrating the ancient Cedars of Lebanon against snow-dusted peaks, hand-varnished in Beirut.\n\u2022 Dimensions: 60 cm \xD7 60 cm (24 in \xD7 24 in)\n\u2022 Medium: Archival Pigment Ink on 400 gsm Cotton Canvas\n\u2022 Finish: UV-protective satin varnish, gallery-wrapped cedar stretcher",
    descriptionAr: "\u0644\u0648\u062D\u0629 \u0641\u0646\u064A\u0629 \u0639\u0627\u0644\u064A\u0629 \u0627\u0644\u062C\u0648\u062F\u0629 \u062A\u062C\u0633\u062F \u0623\u0631\u0632 \u0644\u0628\u0646\u0627\u0646 \u0627\u0644\u0634\u0627\u0645\u062E \u0641\u064A \u0623\u0639\u0627\u0644\u064A \u0627\u0644\u062C\u0628\u0627\u0644\u060C \u0645\u062C\u0647\u0632\u0629 \u0648\u0645\u0637\u0644\u064A\u0629 \u064A\u062F\u0648\u064A\u0627\u064B \u0641\u064A \u0628\u064A\u0631\u0648\u062A.",
    priceUsd: "145.00",
    images: ["/images/products/art-cedars.jpg"],
    isFeatured: true
  },
  {
    sellerEmail: "beirut.art@souqartisan.lb",
    categorySlug: "art",
    name: "Historic View of Beirut & Mount Sannine Fine Print",
    nameAr: "\u0644\u0648\u062D\u0629 \u0628\u0627\u0646\u0648\u0631\u0627\u0645\u0627 \u0628\u064A\u0631\u0648\u062A \u0627\u0644\u0642\u062F\u064A\u0645\u0629 \u0648\u062C\u0628\u0644 \u0635\u0646\u064A\u0646",
    description: "Archival museum reproduction of classic 19th-century Beirut coastal vistas with snow-capped Mount Lebanon on textured cotton rag paper.\n\u2022 Dimensions: 50 cm \xD7 70 cm (19.7 in \xD7 27.5 in)\n\u2022 Paper: 310 gsm Hahnem\xFChle Acid-Free Cotton Rag\n\u2022 Packaging: Shipped flat in reinforced archival portfolio",
    descriptionAr: "\u0637\u0628\u0639\u0629 \u0641\u0646\u064A\u0629 \u0641\u0627\u062E\u0631\u0629 \u0639\u0644\u0649 \u0648\u0631\u0642 \u0627\u0644\u0642\u0637\u0646 \u0627\u0644\u0641\u0627\u062E\u0631 \u0644\u0645\u0646\u0638\u0631 \u062A\u0627\u0631\u064A\u062E\u064A \u064A\u062C\u0645\u0639 \u0628\u064A\u0646 \u0633\u0627\u062D\u0644 \u0628\u064A\u0631\u0648\u062A \u0648\u0642\u0645\u0645 \u062C\u0628\u0644 \u0644\u0628\u0646\u0627\u0646.",
    priceUsd: "120.00",
    images: ["/images/products/art-beirut.jpg"],
    isFeatured: false
  },
  {
    sellerEmail: "baalbek.calligraphy@souqartisan.lb",
    categorySlug: "art",
    name: "Gold Leaf & Cobalt Thuluth Arabic Calligraphy Panel",
    nameAr: "\u0644\u0648\u062D\u0629 \u062E\u0637 \u062B\u0644\u062B \u0639\u0631\u0628\u064A \u0645\u0630\u0647\u0628\u0629 \u0628\u0627\u0644\u0630\u0647\u0628 \u0627\u0644\u062E\u0627\u0644\u0635",
    description: "Hand-lettered classical Thuluth calligraphy panel rendered in shimmering gold ink on deep lapis-cobalt ground with an illuminated crimson border.\n\u2022 Dimensions: 45 cm \xD7 70 cm (18 in \xD7 27.5 in)\n\u2022 Medium: Natural Mineral Pigments & 24K Shell Gold on Prepared Paper\n\u2022 Origin: Handcrafted in Baalbek studio",
    descriptionAr: "\u0644\u0648\u062D\u0629 \u062E\u0637 \u0639\u0631\u0628\u064A \u0623\u0635\u064A\u0644 \u0628\u062E\u0637 \u0627\u0644\u062B\u0644\u062B \u0645\u0631\u0633\u0648\u0645\u0629 \u064A\u062F\u0648\u064A\u0627\u064B \u0628\u0627\u0644\u062D\u0628\u0631 \u0627\u0644\u0630\u0647\u0628\u064A \u0639\u0644\u0649 \u062E\u0644\u0641\u064A\u0629 \u0632\u0631\u0642\u0627\u0621 \u0648\u0625\u0637\u0627\u0631 \u0645\u0632\u062E\u0631\u0641.",
    priceUsd: "175.00",
    images: ["/images/products/art-calligraphy.jpg"],
    isFeatured: false
  },
  {
    sellerEmail: "baalbek.calligraphy@souqartisan.lb",
    categorySlug: "art",
    name: "Byblos Heritage Geometric Stone Mosaic Wall Art",
    nameAr: "\u0644\u0648\u062D\u0629 \u0641\u0633\u064A\u0641\u0633\u0627\u0621 \u062D\u062C\u0631\u064A\u0629 \u062A\u0631\u0627\u062B\u064A\u0629 \u0645\u0633\u062A\u0648\u062D\u0627\u0629 \u0645\u0646 \u062C\u0628\u064A\u0644",
    description: "Hand-cut natural limestone and marble tesserae mosaic inspired by ancient Phoenician-Roman coastal floors of Byblos.\n\u2022 Dimensions: 40 cm \xD7 40 cm (16 in \xD7 16 in)\n\u2022 Material: Natural Lebanese Limestone, Terracotta & Marble Tesserae\n\u2022 Mounting: Ready-to-hang reinforced aluminum backing",
    descriptionAr: "\u0644\u0648\u062D\u0629 \u0641\u0633\u064A\u0641\u0633\u0627\u0621 \u0645\u0635\u0646\u0648\u0639\u0629 \u064A\u062F\u0648\u064A\u0627\u064B \u0645\u0646 \u0627\u0644\u062D\u062C\u0631 \u0627\u0644\u0644\u0628\u0646\u0627\u0646\u064A \u0648\u0627\u0644\u0631\u062E\u0627\u0645 \u0627\u0644\u0637\u0628\u064A\u0639\u064A \u0645\u0633\u062A\u0648\u062D\u0627\u0629 \u0645\u0646 \u062A\u0631\u0627\u062B \u062C\u0628\u064A\u0644.",
    priceUsd: "190.00",
    images: ["/images/products/art-mosaic.jpg"],
    isFeatured: false
  },
  // Leather Goods (4)
  {
    sellerEmail: "hamra.leather@souqartisan.lb",
    categorySlug: "leather",
    name: "Full-Grain Saddle-Stitched Leather Messenger Satchel",
    nameAr: "\u062D\u0642\u064A\u0628\u0629 \u0643\u062A\u0641 \u062C\u0644\u062F\u064A\u0629 \u0641\u0627\u062E\u0631\u0629 \u0645\u062D\u0627\u0643\u0629 \u064A\u062F\u0648\u064A\u0627\u064B",
    description: '100% full-grain vegetable-tanned cowhide messenger satchel crafted with solid metal buckles, waxed thread stitching, and padded laptop sleeve.\n\u2022 Dimensions: 38 cm \xD7 28 cm \xD7 10 cm (15 in \xD7 11 in \xD7 4 in) \u2014 fits 15" laptop\n\u2022 Material: Full-Grain Vegetable-Tanned Cowhide\n\u2022 Features: Adjustable crossbody strap, interior zip pocket & twin front buckles',
    descriptionAr: "\u062D\u0642\u064A\u0628\u0629 \u064A\u062F \u0648\u0643\u062A\u0641 \u0645\u0646 \u0627\u0644\u062C\u0644\u062F \u0627\u0644\u0637\u0628\u064A\u0639\u064A \u0627\u0644\u0645\u062F\u0628\u0648\u063A \u0646\u0628\u0627\u062A\u064A\u0627\u064B \u0648\u0627\u0644\u0645\u062E\u0627\u0637 \u064A\u062F\u0648\u064A\u0627\u064B \u0628\u0625\u0628\u0632\u064A\u0645 \u0645\u0639\u062F\u0646\u064A \u0645\u062A\u064A\u0646.",
    priceUsd: "165.00",
    images: ["/images/products/leather-satchel.jpg"],
    isFeatured: true
  },
  {
    sellerEmail: "hamra.leather@souqartisan.lb",
    categorySlug: "leather",
    name: "Structured Natural Tan Full-Grain Leather Tote Bag",
    nameAr: "\u062D\u0642\u064A\u0628\u0629 \u064A\u062F \u062C\u0644\u062F\u064A\u0629 \u0637\u0628\u064A\u0639\u064A\u0629 \u0628\u0644\u0648\u0646 \u0627\u0644\u0643\u0627\u0645\u064A\u0644",
    description: "Everyday architectural tote cut from thick, unlined full-grain saddle leather with riveted shoulder straps that develop a rich honey patina over time.\n\u2022 Dimensions: 36 cm \xD7 33 cm \xD7 13 cm (14 in \xD7 13 in \xD7 5 in)\n\u2022 Material: 2.2 mm Full-Grain Vegetable-Tanned Leather\n\u2022 Hardware: Solid antique rivets & reinforced base seams",
    descriptionAr: "\u062D\u0642\u064A\u0628\u0629 \u064A\u0648\u0645\u064A\u0629 \u0623\u0646\u064A\u0642\u0629 \u0645\u0642\u0635\u0648\u0635\u0629 \u0645\u0646 \u0627\u0644\u062C\u0644\u062F \u0627\u0644\u0637\u0628\u064A\u0639\u064A \u0627\u0644\u0643\u0627\u0645\u0644 \u0645\u0639 \u0645\u0642\u0627\u0628\u0636 \u0645\u062B\u0628\u062A\u0629 \u0628\u0645\u0633\u0627\u0645\u064A\u0631 \u0645\u0639\u062F\u0646\u064A\u0629 \u0645\u062A\u064A\u0646\u0629.",
    priceUsd: "148.00",
    images: ["/images/products/leather-tote.jpg"],
    isFeatured: false
  },
  {
    sellerEmail: "hamra.leather@souqartisan.lb",
    categorySlug: "leather",
    name: "Hand-Stitched Textured Leather Bifold Wallet",
    nameAr: "\u0645\u062D\u0641\u0638\u0629 \u062C\u0644\u062F\u064A\u0629 \u0631\u062C\u0627\u0644\u064A\u0629 \u0645\u062D\u0627\u0643\u0629 \u064A\u062F\u0648\u064A\u0627\u064B",
    description: "Slim saddle-stitched bifold wallet crafted from textured full-grain leather with 6 card slots and a full-length bill compartment.\n\u2022 Dimensions: 11.5 cm \xD7 9 cm (folded)\n\u2022 Material: Textured Full-Grain Cowhide & Waxed Linen Thread\n\u2022 Craftsmanship: Hand-burnished beveled edges",
    descriptionAr: "\u0645\u062D\u0641\u0638\u0629 \u0646\u0642\u0648\u062F \u0643\u0644\u0627\u0633\u064A\u0643\u064A\u0629 \u0645\u0646 \u0627\u0644\u062C\u0644\u062F \u0627\u0644\u0637\u0628\u064A\u0639\u064A \u0627\u0644\u0645\u062D\u0627\u0643 \u064A\u062F\u0648\u064A\u0627\u064B \u0628\u062E\u064A\u0648\u0637 \u0627\u0644\u0643\u062A\u0627\u0646 \u0627\u0644\u0645\u0634\u0645\u0639\u0629.",
    priceUsd: "52.00",
    images: ["/images/products/leather-wallet.jpg"],
    isFeatured: false
  },
  {
    sellerEmail: "tripoli.craft@souqartisan.lb",
    categorySlug: "leather",
    name: "Hand-Bound Pebbled Leather Travel Journal (A5)",
    nameAr: "\u062F\u0641\u062A\u0631 \u0645\u0630\u0643\u0631\u0627\u062A \u0645\u063A\u0644\u0641 \u0628\u0627\u0644\u062C\u0644\u062F \u0627\u0644\u0637\u0628\u064A\u0639\u064A",
    description: "Compact travel notebook wrapped in supple stitched cognac leather with 200 pages of fountain-pen-friendly acid-free cream cotton paper.\n\u2022 Size: A5 (14.8 cm \xD7 21 cm / 5.8 in \xD7 8.3 in)\n\u2022 Paper: 200 pages, 120 gsm Acid-Free Archival Cream Paper\n\u2022 Binding: Hand-sewn spine with durable pebbled leather cover",
    descriptionAr: "\u062F\u0641\u062A\u0631 \u0645\u0644\u0627\u062D\u0638\u0627\u062A \u0639\u0645\u0644\u064A \u0645\u063A\u0644\u0641 \u0628\u0627\u0644\u062C\u0644\u062F \u0627\u0644\u0637\u0628\u064A\u0639\u064A \u0627\u0644\u0645\u062D\u0627\u0643 \u064A\u062F\u0648\u064A\u0627\u064B \u0645\u0639 \u0662\u0660\u0660 \u0635\u0641\u062D\u0629 \u0645\u0646 \u0627\u0644\u0648\u0631\u0642 \u0627\u0644\u0642\u0637\u0646\u064A \u0627\u0644\u0641\u0627\u062E\u0631.",
    priceUsd: "36.00",
    images: ["/images/products/leather-journal.jpg"],
    isFeatured: false
  },
  // Woodwork (2)
  {
    sellerEmail: "tripoli.craft@souqartisan.lb",
    categorySlug: "woodwork",
    name: "Carved Lebanese Olive Wood Salad & Serving Bowl",
    nameAr: "\u0648\u0639\u0627\u0621 \u0633\u0644\u0637\u0629 \u0645\u0646\u062D\u0648\u062A \u0645\u0646 \u062E\u0634\u0628 \u0627\u0644\u0632\u064A\u062A\u0648\u0646 \u0627\u0644\u0644\u0628\u0646\u0627\u0646\u064A",
    description: "Hand-turned from sustainably pruned northern Lebanese olive wood, revealing dramatic golden-brown natural grain and finished with food-safe beeswax.\n\u2022 Dimensions: 28 cm diameter \xD7 10 cm height (11 in \xD7 4 in)\n\u2022 Material: 100% Solid Lebanese Olive Wood (Olea europaea)\n\u2022 Care: Hand-wash with warm water; condition occasionally with olive oil",
    descriptionAr: "\u0648\u0639\u0627\u0621 \u062A\u0642\u062F\u064A\u0645 \u0645\u0646\u062D\u0648\u062A \u0645\u0646 \u062E\u0634\u0628 \u0627\u0644\u0632\u064A\u062A\u0648\u0646 \u0627\u0644\u0644\u0628\u0646\u0627\u0646\u064A \u0627\u0644\u0637\u0628\u064A\u0639\u064A \u0648\u0645\u0639\u0627\u0644\u062C \u0628\u0634\u0645\u0639 \u0627\u0644\u0639\u0633\u0644 \u0627\u0644\u0646\u0642\u064A.",
    priceUsd: "54.00",
    images: ["/images/products/woodwork-olive.jpg"],
    isFeatured: false
  },
  {
    sellerEmail: "tripoli.craft@souqartisan.lb",
    categorySlug: "woodwork",
    name: "Hand-Turned Olive Wood Mortar & Pestle Set",
    nameAr: "\u0647\u0627\u0648\u0646 \u0648\u0645\u062F\u0642\u0629 \u064A\u062F\u0648\u064A\u0629 \u0645\u0646 \u062E\u0634\u0628 \u0627\u0644\u0632\u064A\u062A\u0648\u0646",
    description: "Heavy, solid-carved wooden mortar and pestle ideal for crushing garlic, pine nuts, and traditional Lebanese spices without absorbing odors.\n\u2022 Mortar: 13 cm diameter \xD7 9 cm height (5.1 in \xD7 3.5 in)\n\u2022 Pestle: 15 cm length (5.9 in)\n\u2022 Material: Dense Aged Olive Wood with natural mineral oil finish",
    descriptionAr: "\u0647\u0627\u0648\u0646 \u062A\u0642\u0644\u064A\u062F\u064A \u0645\u062A\u064A\u0646 \u0645\u0646\u062D\u0648\u062A \u0645\u0646 \u0642\u0637\u0639\u0629 \u0648\u0627\u062D\u062F\u0629 \u0645\u0646 \u0627\u0644\u062E\u0634\u0628 \u0627\u0644\u0635\u0644\u0628 \u0644\u0637\u062D\u0646 \u0627\u0644\u062B\u0648\u0645 \u0648\u0627\u0644\u062A\u0648\u0627\u0628\u0644.",
    priceUsd: "38.00",
    images: ["/images/products/woodwork-carved.jpg"],
    isFeatured: false
  },
  // Glass Art (2)
  {
    sellerEmail: "sarafand.glass@souqartisan.lb",
    categorySlug: "glass-art",
    name: "Sarafand Handblown 3-Globe Mosaic Chandelier Lamp",
    nameAr: "\u062B\u0631\u064A\u0627 \u0641\u0633\u064A\u0641\u0633\u0627\u0621 \u0632\u062C\u0627\u062C\u064A\u0629 \u064A\u062F\u0648\u064A\u0629 \u0645\u0646 \u0627\u0644\u0635\u0631\u0641\u0646\u062F",
    description: "Three-tier artisan chandelier featuring hundreds of hand-cut colored glass tesserae set onto mouth-blown glass globes with antique bronze fittings.\n\u2022 Dimensions: 68 cm drop \xD7 28 cm spread (27 in \xD7 11 in)\n\u2022 Bulb Type: 3 \xD7 E12 / E14 Candelabra LED (max 25W each)\n\u2022 Craftsmanship: Individually hand-mosaic globes from Sarafand",
    descriptionAr: "\u062B\u0631\u064A\u0627 \u062B\u0644\u0627\u062B\u064A\u0629 \u0645\u0646 \u0627\u0644\u0641\u0633\u064A\u0641\u0633\u0627\u0621 \u0627\u0644\u0632\u062C\u0627\u062C\u064A\u0629 \u0627\u0644\u0645\u0644\u0648\u0646\u0629 \u0627\u0644\u0645\u062C\u0645\u0639\u0629 \u064A\u062F\u0648\u064A\u0627\u064B \u0628\u0623\u0644\u0648\u0627\u0646 \u062F\u0627\u0641\u0626\u0629 \u0648\u0625\u0637\u0627\u0631 \u0628\u0631\u0648\u0646\u0632\u064A.",
    priceUsd: "135.00",
    images: ["/images/products/glass-lantern.jpg"],
    isFeatured: false
  },
  {
    sellerEmail: "sarafand.glass@souqartisan.lb",
    categorySlug: "glass-art",
    name: "Amber Free-Blown Phoenician Glass Vessel",
    nameAr: "\u0622\u0646\u064A\u0629 \u0632\u062C\u0627\u062C\u064A\u0629 \u0641\u064A\u0646\u064A\u0642\u064A\u0629 \u0645\u0646\u0641\u0648\u062E\u0629 \u064A\u062F\u0648\u064A\u0627\u064B",
    description: "Individually mouth-blown in Sarafand using recycled glass heated in a wood-fired furnace, showcasing organic seed-bubble textures and warm amber glow.\n\u2022 Dimensions: 22 cm height \xD7 16 cm diameter; 950 ml capacity\n\u2022 Material: 100% Recycled Mouth-Blown Artisan Glass\n\u2022 Care: Hand-wash gently with warm soapy water",
    descriptionAr: "\u0642\u0637\u0639\u0629 \u0641\u0646\u064A\u0629 \u0645\u0646\u0641\u0648\u062E\u0629 \u0628\u0627\u0644\u0641\u0645 \u0639\u0644\u0649 \u0627\u0644\u0637\u0631\u064A\u0642\u0629 \u0627\u0644\u0641\u064A\u0646\u064A\u0642\u064A\u0629 \u0627\u0644\u062A\u0642\u0644\u064A\u062F\u064A\u0629 \u0641\u064A \u0645\u0634\u0627\u063A\u0644 \u0627\u0644\u0635\u0631\u0641\u0646\u062F.",
    priceUsd: "58.00",
    images: ["/images/products/glass-carafe.jpg", "/images/artisans/workshop-glass.jpg"],
    isFeatured: false
  }
];
async function ensureUser(params) {
  const existing = await storage.getUserByEmail(params.email);
  let user = existing;
  if (!user) {
    user = await storage.createUser({
      email: params.email,
      passwordHash: params.passwordHash,
      firstName: params.firstName,
      lastName: params.lastName
    });
  }
  for (const roleName of params.rolesToAssign) {
    await storage.assignRoleToUser(user.id, roleName);
  }
  return user;
}
async function cleanupSmokeTestData() {
  const testSellers = await db.select({ id: sellers.id }).from(sellers).where(like(sellers.businessName, "test_audit_%"));
  const testSellerIds = testSellers.map((s) => s.id);
  const smokeOrders = await db.select({ id: orders.id }).from(orders).where(like(orders.orderNumber, "SA-SMOKE-%"));
  const smokeOrderIds = smokeOrders.map((o) => o.id);
  if (smokeOrderIds.length > 0) {
    await db.delete(orderItems).where(inArray(orderItems.orderId, smokeOrderIds));
    await db.delete(orders).where(inArray(orders.id, smokeOrderIds));
  }
  if (testSellerIds.length > 0) {
    const testProds = await db.select({ id: products.id }).from(products).where(inArray(products.sellerId, testSellerIds));
    const testProdIds = testProds.map((p2) => p2.id);
    if (testProdIds.length > 0) {
      await db.delete(orderItems).where(inArray(orderItems.productId, testProdIds));
      await db.delete(products).where(inArray(products.id, testProdIds));
    }
    await db.delete(orders).where(inArray(orders.sellerId, testSellerIds));
    await db.delete(sellerBalances).where(inArray(sellerBalances.sellerId, testSellerIds));
    await db.delete(sellers).where(inArray(sellers.id, testSellerIds));
  }
  const testProducts = await db.select({ id: products.id }).from(products).where(like(products.name, "test_audit_%"));
  if (testProducts.length > 0) {
    const ids = testProducts.map((p2) => p2.id);
    await db.delete(orderItems).where(inArray(orderItems.productId, ids));
    await db.delete(products).where(inArray(products.id, ids));
  }
  const testUser = await storage.getUserByEmail("test@test.com");
  if (testUser) {
    await db.delete(userRoles).where(eq5(userRoles.userId, testUser.id));
    await db.delete(users).where(eq5(users.id, testUser.id));
  }
}
async function seedDemoData() {
  console.log("1. Bootstrapping roles & categories...");
  await seedDatabase();
  console.log("2. Cleaning up smoke-test artifacts...");
  await cleanupSmokeTestData();
  const passwordHash = await bcrypt2.hash("DemoPass123!", 10);
  const existingAdmin = await storage.getUserByEmail("superadmin@almahata.com");
  let adminActorId = existingAdmin?.id;
  if (existingAdmin) {
    await storage.assignRoleToUser(existingAdmin.id, "admin");
    await storage.assignRoleToUser(existingAdmin.id, "buyer");
  }
  const demoBuyer = await ensureUser({
    email: "buyer@souqartisan.lb",
    firstName: "Zeina",
    lastName: "Mansour",
    passwordHash,
    rolesToAssign: ["buyer"]
  });
  if (!adminActorId) {
    const fallbackAdmin = await ensureUser({
      email: "admin@souqartisan.lb",
      firstName: "Platform",
      lastName: "Admin",
      passwordHash,
      rolesToAssign: ["buyer", "admin"]
    });
    adminActorId = fallbackAdmin.id;
  }
  console.log("3. Seeding Lebanese artisan workshops...");
  const sellerByEmail = /* @__PURE__ */ new Map();
  for (const spec of DEMO_SELLERS) {
    const rolesToAssign = spec.status === "approved" ? ["buyer", "seller"] : ["buyer"];
    const owner = await ensureUser({
      email: spec.email,
      firstName: spec.firstName,
      lastName: spec.lastName,
      passwordHash,
      rolesToAssign
    });
    let [existingSeller] = await db.select().from(sellers).where(eq5(sellers.ownerUserId, owner.id));
    if (!existingSeller) {
      const [inserted] = await db.insert(sellers).values({
        ownerUserId: owner.id,
        businessName: spec.businessName,
        businessNameAr: spec.businessNameAr,
        bio: spec.bio,
        phone: spec.phone,
        location: spec.location,
        deliveryAreas: spec.deliveryAreas,
        profileImage: spec.profileImage,
        coverImage: spec.coverImage,
        status: spec.status,
        reviewedAt: spec.status === "approved" ? /* @__PURE__ */ new Date() : null,
        reviewedBy: spec.status === "approved" ? adminActorId : null
      }).returning();
      existingSeller = inserted;
      await db.insert(sellerBalances).values({ sellerId: existingSeller.id }).onConflictDoNothing();
      if (spec.status === "approved") {
        await storage.logAdminAction({
          adminUserId: adminActorId,
          action: "seller_approved",
          targetType: "seller",
          targetId: existingSeller.id,
          metadata: { businessName: spec.businessName, status: "approved" }
        });
      }
    } else {
      const [updated] = await db.update(sellers).set({
        businessName: spec.businessName,
        businessNameAr: spec.businessNameAr,
        bio: spec.bio,
        phone: spec.phone,
        location: spec.location,
        deliveryAreas: spec.deliveryAreas,
        profileImage: spec.profileImage,
        coverImage: spec.coverImage,
        status: spec.status,
        updatedAt: /* @__PURE__ */ new Date()
      }).where(eq5(sellers.id, existingSeller.id)).returning();
      existingSeller = updated;
    }
    sellerByEmail.set(spec.email, existingSeller);
  }
  console.log("4. Seeding Amazon/Google-inspired artisan catalog...");
  const allCategories = await db.select().from(categories);
  const categoryBySlug = new Map(allCategories.map((c) => [c.slug, c]));
  const productByName = /* @__PURE__ */ new Map();
  const oldToNewName = {
    "Byblos Gold-Plated Cabochon Drop Earrings": "Byblos 18K Gold-Plated Moonstone Drop Earrings",
    "Hammered Silver & Turquoise Bezel Ring": "925 Sterling Silver & Turquoise Hammered Bezel Ring",
    "Mediterranean Pearl & Sapphire Cascade Earrings": "Freshwater Pearl & Blue Quartz Cascade Earrings",
    "Hand-Painted Heritage Ceramic Bowl": "Hand-Painted Heritage Glazed Ceramic Serving Bowl",
    "Incised Terracotta Mountain Amphora": "Incised Terracotta Mountain Amphora Vessel",
    "Glazed Relief Decorative Ceramic Jar": "Glazed Relief Decorative Ceramic Amphora Jar",
    "Chouf Hand-Loomed Striped Woven Tapestry": "Chouf Hand-Loomed Striped Woven Tapestry Runner",
    "Crimson & Gold Botanical Embroidered Runner": "Crimson & Gold Botanical Embroidered Table Runner",
    "Sidon Pierced Brass Geometric Lantern": "Sidon Hand-Pierced Brass Hanging Geometric Lantern",
    "Hand-Hammered Lebanese Copper Rakweh": "Hand-Hammered Solid Copper Lebanese Rakweh (Cezve)",
    "Walnut Marquetry Keepsake Jewelry Box": "Walnut & Marquetry Keepsake Jewelry Box",
    "Historic View of Beirut & Mount Lebanon Print": "Historic View of Beirut & Mount Sannine Fine Print",
    "Crimson Saddle-Stitched Leather Satchel": "Full-Grain Saddle-Stitched Leather Messenger Satchel",
    "Hand-Bound Pebbled Leather Travel Journal": "Hand-Bound Pebbled Leather Travel Journal (A5)",
    "Carved Lebanese Olive Wood Salad Bowl": "Carved Lebanese Olive Wood Salad & Serving Bowl",
    "Hand-Turned Olive Wood Mortar & Pestle": "Hand-Turned Olive Wood Mortar & Pestle Set",
    "Sarafand Handblown Mosaic Chandelier Lamp": "Sarafand Handblown 3-Globe Mosaic Chandelier Lamp"
  };
  for (const [oldName, newName] of Object.entries(oldToNewName)) {
    await db.update(products).set({ name: newName }).where(eq5(products.name, oldName));
  }
  const tripoliSeller = sellerByEmail.get("tripoli.craft@souqartisan.lb");
  if (tripoliSeller) {
    const [oldSatchel] = await db.select().from(products).where(and4(eq5(products.sellerId, tripoliSeller.id), eq5(products.name, "Full-Grain Saddle-Stitched Leather Messenger Satchel")));
    if (oldSatchel) {
      await db.delete(orderItems).where(eq5(orderItems.productId, oldSatchel.id));
      await db.delete(products).where(eq5(products.id, oldSatchel.id));
    }
  }
  const rashayaSeller = sellerByEmail.get("rashaya.pottery@souqartisan.lb");
  if (rashayaSeller) {
    const [oldJar] = await db.select().from(products).where(and4(eq5(products.sellerId, rashayaSeller.id), eq5(products.name, "Glazed Relief Decorative Ceramic Amphora Jar")));
    if (oldJar) {
      await db.delete(orderItems).where(eq5(orderItems.productId, oldJar.id));
      await db.delete(products).where(eq5(products.id, oldJar.id));
    }
  }
  for (const prodSpec of DEMO_PRODUCTS) {
    const seller = sellerByEmail.get(prodSpec.sellerEmail);
    const category = categoryBySlug.get(prodSpec.categorySlug);
    if (!seller || !category) continue;
    const [existingProd] = await db.select().from(products).where(and4(eq5(products.sellerId, seller.id), eq5(products.name, prodSpec.name)));
    if (!existingProd) {
      const [inserted] = await db.insert(products).values({
        sellerId: seller.id,
        categoryId: category.id,
        name: prodSpec.name,
        nameAr: prodSpec.nameAr,
        description: prodSpec.description,
        descriptionAr: prodSpec.descriptionAr,
        priceUsd: prodSpec.priceUsd,
        images: prodSpec.images,
        isAvailable: prodSpec.isAvailable ?? true,
        isFeatured: prodSpec.isFeatured
      }).returning();
      productByName.set(prodSpec.name, inserted);
    } else {
      const [updated] = await db.update(products).set({
        categoryId: category.id,
        nameAr: prodSpec.nameAr,
        description: prodSpec.description,
        descriptionAr: prodSpec.descriptionAr,
        priceUsd: prodSpec.priceUsd,
        images: prodSpec.images,
        isFeatured: prodSpec.isFeatured,
        isAvailable: prodSpec.isAvailable ?? true,
        deletedAt: null,
        updatedAt: /* @__PURE__ */ new Date()
      }).where(eq5(products.id, existingProd.id)).returning();
      productByName.set(prodSpec.name, updated);
    }
  }
  console.log("5. Seeding realistic COD orders & seller balances...");
  const demoOrders = [
    {
      orderNumber: "SA-DEMO-1001",
      sellerEmail: "byblos.jewelry@souqartisan.lb",
      buyerName: "Zeina Mansour",
      buyerPhone: "+961 3 412 889",
      buyerEmail: "buyer@souqartisan.lb",
      deliveryAddress: "Achrafieh, Sassine Square, Bldg 14, Beirut",
      deliveryNotes: "Call 15 minutes before arrival",
      status: "delivered",
      items: [
        { productName: "Byblos 18K Gold-Plated Moonstone Drop Earrings", quantity: 1 },
        { productName: "925 Sterling Silver & Turquoise Hammered Bezel Ring", quantity: 1 }
      ]
    },
    {
      orderNumber: "SA-DEMO-1002",
      sellerEmail: "sidon.decor@souqartisan.lb",
      buyerName: "Jad Abi Nader",
      buyerPhone: "+961 70 882 310",
      buyerEmail: "jad.n@example.com",
      deliveryAddress: "Verdun Street, Al Bustan Tower, Fl 6, Beirut",
      deliveryNotes: "Gift wrap requested",
      status: "delivered",
      items: [
        { productName: "Sidon Hand-Pierced Brass Hanging Geometric Lantern", quantity: 1 },
        { productName: "Hand-Hammered Solid Copper Lebanese Rakweh (Cezve)", quantity: 2 }
      ]
    },
    {
      orderNumber: "SA-DEMO-1003",
      sellerEmail: "beirut.art@souqartisan.lb",
      buyerName: "Nour El Hage",
      buyerPhone: "+961 71 205 944",
      buyerEmail: "nour.h@example.com",
      deliveryAddress: "Dbayeh Waterfront, Block C, Metn",
      deliveryNotes: null,
      status: "delivered",
      items: [{ productName: "Pilgrimage to the Cedars \u2014 Archival Canvas Edition", quantity: 1 }]
    },
    {
      orderNumber: "SA-DEMO-1004",
      sellerEmail: "tripoli.craft@souqartisan.lb",
      buyerName: "Rayan Choucair",
      buyerPhone: "+961 3 998 124",
      buyerEmail: "rayan@example.com",
      deliveryAddress: "Hamra, Bliss Street, Apt 4B, Beirut",
      deliveryNotes: "Leave with building concierge if unavailable",
      status: "shipped",
      items: [
        { productName: "Carved Lebanese Olive Wood Salad & Serving Bowl", quantity: 1 },
        { productName: "Hand-Bound Pebbled Leather Travel Journal (A5)", quantity: 1 }
      ]
    },
    {
      orderNumber: "SA-DEMO-1005",
      sellerEmail: "rashaya.pottery@souqartisan.lb",
      buyerName: "Maya Fares",
      buyerPhone: "+961 76 310 552",
      buyerEmail: "maya.f@example.com",
      deliveryAddress: "Jounieh, Sahel Alma, Villa 9, Keserwan",
      deliveryNotes: "Fragile ceramic packaging",
      status: "confirmed",
      items: [
        { productName: "Hand-Painted Heritage Glazed Ceramic Serving Bowl", quantity: 2 },
        { productName: "Incised Terracotta Mountain Amphora Vessel", quantity: 1 }
      ]
    },
    {
      orderNumber: "SA-DEMO-1006",
      sellerEmail: "sarafand.glass@souqartisan.lb",
      buyerName: "Sami Karam",
      buyerPhone: "+961 3 771 605",
      buyerEmail: "sami.k@example.com",
      deliveryAddress: "Baabda, Presidential Palace Rd, Bldg 22",
      deliveryNotes: null,
      status: "pending",
      items: [{ productName: "Sarafand Handblown 3-Globe Mosaic Chandelier Lamp", quantity: 1 }]
    },
    {
      orderNumber: "SA-DEMO-1007",
      sellerEmail: "chouf.textiles@souqartisan.lb",
      buyerName: "Carla Gemayel",
      buyerPhone: "+961 70 554 218",
      buyerEmail: "carla.g@example.com",
      deliveryAddress: "Bikfaya, Main Square, Mount Lebanon",
      deliveryNotes: null,
      status: "pending",
      items: [
        { productName: "Chouf Hand-Loomed Striped Woven Tapestry Runner", quantity: 1 },
        { productName: "Crimson & Gold Botanical Embroidered Table Runner", quantity: 1 }
      ]
    },
    {
      orderNumber: "SA-DEMO-1008",
      sellerEmail: "byblos.jewelry@souqartisan.lb",
      buyerName: "Dina Traboulsi",
      buyerPhone: "+961 71 445 009",
      buyerEmail: "dina.t@example.com",
      deliveryAddress: "Zahle, Boulevard Road, Bekaa",
      deliveryNotes: "Cancelled by buyer prior to dispatch",
      status: "cancelled",
      items: [{ productName: "Freshwater Pearl & Blue Quartz Cascade Earrings", quantity: 1 }]
    },
    {
      orderNumber: "SA-DEMO-1009",
      sellerEmail: "hamra.leather@souqartisan.lb",
      buyerName: "Karim Rizk",
      buyerPhone: "+961 3 218 407",
      buyerEmail: "karim.r@example.com",
      deliveryAddress: "Gemmayzeh, Gouraud Street, Bldg 18, Beirut",
      deliveryNotes: null,
      status: "delivered",
      items: [
        { productName: "Full-Grain Saddle-Stitched Leather Messenger Satchel", quantity: 1 },
        { productName: "Hand-Stitched Textured Leather Bifold Wallet", quantity: 1 }
      ]
    },
    {
      orderNumber: "SA-DEMO-1010",
      sellerEmail: "zahle.ceramics@souqartisan.lb",
      buyerName: "Lina Bassil",
      buyerPhone: "+961 70 119 843",
      buyerEmail: "lina.b@example.com",
      deliveryAddress: "Broummana, Pine Ridge Apt 3, Metn",
      deliveryNotes: null,
      status: "delivered",
      items: [{ productName: "Handcrafted Starburst Ceramic Mug Set (Set of 4)", quantity: 1 }]
    },
    {
      orderNumber: "SA-DEMO-1011",
      sellerEmail: "baalbek.calligraphy@souqartisan.lb",
      buyerName: "Fadi Harb",
      buyerPhone: "+961 3 604 921",
      buyerEmail: "fadi.h@example.com",
      deliveryAddress: "Hazmieh, Mar Takla, Bldg 7",
      deliveryNotes: "Handle frame carefully",
      status: "confirmed",
      items: [{ productName: "Gold Leaf & Cobalt Thuluth Arabic Calligraphy Panel", quantity: 1 }]
    },
    {
      orderNumber: "SA-DEMO-1012",
      sellerEmail: "hamra.leather@souqartisan.lb",
      buyerName: "Tala Chamoun",
      buyerPhone: "+961 76 902 145",
      buyerEmail: "tala.c@example.com",
      deliveryAddress: "Clemenceau, Beirut",
      deliveryNotes: null,
      status: "pending",
      items: [{ productName: "Structured Natural Tan Full-Grain Leather Tote Bag", quantity: 1 }]
    }
  ];
  for (const ordSpec of demoOrders) {
    const seller = sellerByEmail.get(ordSpec.sellerEmail);
    if (!seller) continue;
    const [existingOrder] = await db.select().from(orders).where(eq5(orders.orderNumber, ordSpec.orderNumber));
    if (existingOrder) continue;
    let subtotal = 0;
    const itemRows = [];
    for (const item of ordSpec.items) {
      const prod = productByName.get(item.productName);
      if (!prod) continue;
      const unitPrice = Number(prod.priceUsd);
      subtotal += unitPrice * item.quantity;
      itemRows.push({
        productId: prod.id,
        productName: prod.name,
        quantity: item.quantity,
        priceUsd: unitPrice.toFixed(2)
      });
    }
    if (itemRows.length === 0) continue;
    const commissionRate = Number(seller.commissionRate);
    const commission = subtotal * commissionRate;
    const sellerNet = subtotal - commission;
    const paymentStatus = ordSpec.status === "delivered" ? "collected" : ordSpec.status === "cancelled" ? "failed" : "pending";
    const [insertedOrder] = await db.insert(orders).values({
      orderNumber: ordSpec.orderNumber,
      sellerId: seller.id,
      buyerUserId: ordSpec.buyerEmail === demoBuyer.email ? demoBuyer.id : null,
      buyerName: ordSpec.buyerName,
      buyerPhone: ordSpec.buyerPhone,
      buyerEmail: ordSpec.buyerEmail,
      deliveryAddress: ordSpec.deliveryAddress,
      deliveryNotes: ordSpec.deliveryNotes,
      status: ordSpec.status,
      paymentMethod: "cod",
      paymentStatus,
      subtotalUsd: subtotal.toFixed(2),
      commissionUsd: commission.toFixed(2),
      sellerNetUsd: sellerNet.toFixed(2),
      totalUsd: subtotal.toFixed(2)
    }).returning();
    await db.insert(orderItems).values(
      itemRows.map((row) => ({ ...row, orderId: insertedOrder.id }))
    );
  }
  console.log("6. Reconciling seller balances...");
  for (const seller of Array.from(sellerByEmail.values())) {
    const sellerOrders = await db.select().from(orders).where(eq5(orders.sellerId, seller.id));
    let available = 0;
    let pending = 0;
    for (const o of sellerOrders) {
      const net = Number(o.sellerNetUsd);
      if (o.status === "delivered") available += net;
      else if (o.status !== "cancelled") pending += net;
    }
    await db.insert(sellerBalances).values({
      sellerId: seller.id,
      availableUsd: available.toFixed(2),
      pendingUsd: pending.toFixed(2)
    }).onConflictDoUpdate({
      target: sellerBalances.sellerId,
      set: {
        availableUsd: available.toFixed(2),
        pendingUsd: pending.toFixed(2),
        updatedAt: /* @__PURE__ */ new Date()
      }
    });
  }
  console.log("Demo seed complete!");
}
if (process.argv[1]?.endsWith("seed-demo.ts") || process.argv[1]?.endsWith("seed-demo.js")) {
  import("dotenv/config").then(() => seedDemoData()).then(() => process.exit(0)).catch((err) => {
    console.error("Demo seed failed:", err);
    process.exit(1);
  });
}

// server/app.ts
if (!process.env.JWT_SECRET && !process.env.VERCEL) {
  throw new Error("JWT_SECRET environment variable is required");
}
var app = express();
app.use(
  express.json({
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    }
  })
);
app.use(express.urlencoded({ extended: false }));
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    if (req.path.startsWith("/api")) {
      const duration = Date.now() - start;
      console.log(`${req.method} ${req.path} ${res.statusCode} in ${duration}ms`);
    }
  });
  next();
});
app.get("/api/health", async (_req, res) => {
  const hasDatabaseUrl = Boolean(getDatabaseUrl());
  const hasJwtSecret = Boolean(process.env.JWT_SECRET);
  if (!hasDatabaseUrl || !hasJwtSecret) {
    return res.status(500).json({
      ok: false,
      hasDatabaseUrl,
      hasJwtSecret,
      error: "Missing required environment variables"
    });
  }
  try {
    const probe = await db.execute(
      sql5`SELECT 1 AS alive, to_regclass('public.users') IS NOT NULL AS schema_ready`
    );
    const row = probe.rows[0];
    return res.json({
      ok: true,
      hasDatabaseUrl,
      hasJwtSecret,
      schemaReady: Boolean(row?.schema_ready)
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      hasDatabaseUrl,
      hasJwtSecret,
      error: err?.message || "Database connection failed"
    });
  }
});
registerUploadRoutes(app);
async function ensureSchemaMigrated() {
  const migrationsFolder = path2.resolve(process.cwd(), "migrations");
  if (!fs2.existsSync(migrationsFolder)) {
    return;
  }
  const check = await db.execute(sql5`
    SELECT
      to_regclass('public.users') AS users_table,
      to_regclass('drizzle.__drizzle_migrations') AS migrations_table
  `);
  const row = check.rows[0];
  if (!row?.users_table || row?.migrations_table) {
    await migrate(db, { migrationsFolder });
  }
}
async function bootstrapOnStart() {
  if (!getDatabaseUrl() || !process.env.JWT_SECRET) {
    throw new Error("Missing DATABASE_URL or JWT_SECRET environment variable");
  }
  await ensureSchemaMigrated();
  await seedDatabase();
  const [hasExpandedSeed] = await db.select({ id: users.id }).from(users).where(eq6(users.email, "baalbek.calligraphy@souqartisan.lb")).limit(1);
  if (!hasExpandedSeed) {
    const approvedSellers = await db.select({ id: sellers.id }).from(sellers).where(and5(eq6(sellers.status, "approved"), isNull4(sellers.deletedAt))).limit(10);
    if (approvedSellers.length < 10) {
      await seedDemoData();
    }
  }
}
var seedPromise = null;
app.use(async (_req, _res, next) => {
  try {
    if (!seedPromise) {
      seedPromise = bootstrapOnStart();
    }
    await seedPromise;
    next();
  } catch (err) {
    seedPromise = null;
    next(err);
  }
});
registerRoutes(app);
app.use((err, _req, res, _next) => {
  const status = err.status || err.statusCode || 500;
  const message = err.message || "Internal Server Error";
  console.error("Unhandled error:", err);
  if (!res.headersSent) {
    res.status(status).json({ message });
  }
});
var app_default = app;

// server/vercel.ts
var vercel_default = app_default;
export {
  vercel_default as default
};
