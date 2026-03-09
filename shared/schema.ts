import { pgTable, text, serial, integer, boolean, timestamp, numeric, jsonb, unique } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Enums
export const userRoles = ["admin", "manager", "staff", "customer"] as const;
export const bookingStatus = ["pending", "confirmed", "cancelled", "completed"] as const;
export const paymentStatus = ["pending", "paid", "failed", "refunded"] as const;
export const paymentMethods = ["wallet", "cash"] as const;

// Users Table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role", { enum: userRoles }).default("customer").notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  isEmailVerified: boolean("is_email_verified").default(false).notNull(),
  phone: text("phone"),
  walletBalance: numeric("wallet_balance", { precision: 12, scale: 2 }).default("0.00").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Fields Table
export const fields = pgTable("fields", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // e.g., "5v5", "7v7"
  pricePerHour: numeric("price_per_hour", { precision: 10, scale: 2 }).notNull(),
  location: text("location").notNull(),
  latitude: numeric("latitude", { precision: 10, scale: 8 }),
  longitude: numeric("longitude", { precision: 11, scale: 8 }),
  description: text("description"),
  images: text("images").array(), // Array of image URLs
  features: jsonb("features"), // e.g. { "lighting": true, "parking": true }
  isMaintenance: boolean("is_maintenance").default(false),
  managerId: integer("manager_id").references(() => users.id, { onDelete: 'set null' }),
});

// Promotions Table
export const promotions = pgTable("promotions", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  discountType: text("discount_type", { enum: ["percentage", "fixed"] }).notNull(),
  discountValue: numeric("discount_value", { precision: 10, scale: 2 }).notNull(),
  validFrom: timestamp("valid_from").notNull(),
  validUntil: timestamp("valid_until").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  usageLimit: integer("usage_limit"), // Null means unlimited
  usageCount: integer("usage_count").default(0).notNull(),
});

// Promotion Usages Table — Tracks which users used which promotions
export const promotionUsages = pgTable("promotion_usages", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  promoId: integer("promo_id").notNull().references(() => promotions.id, { onDelete: 'cascade' }),
  usedAt: timestamp("used_at").defaultNow(),
}, (t) => ({
  uniqueUsage: unique().on(t.userId, t.promoId),
}));

// Bookings Table
export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  fieldId: integer("field_id").notNull().references(() => fields.id, { onDelete: 'cascade' }),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  status: text("status", { enum: bookingStatus }).default("pending").notNull(),
  totalPrice: numeric("total_price", { precision: 12, scale: 2 }).notNull(),
  paymentStatus: text("payment_status", { enum: paymentStatus }).default("pending").notNull(),
  isOpenToJoin: boolean("is_open_to_join").default(false).notNull(),
  maxPlayers: integer("max_players").default(10).notNull(),
  joinedPlayersCount: integer("joined_players_count").default(1).notNull(),
  promoId: integer("promo_id").references(() => promotions.id, { onDelete: 'set null' }),
  escrowBalance: numeric("escrow_balance", { precision: 12, scale: 2 }).default("0.00").notNull(),
  isCheckedIn: boolean("is_checked_in").default(false).notNull(),
  checkedInAt: timestamp("checked_in_at"),
  checkedInBy: integer("checked_in_by").references(() => users.id),
  paymentMethod: text("payment_method", { enum: paymentMethods }).default("cash").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Match Joins Table — Tracks who joined each public match (prevents duplicate joins)
export const matchJoins = pgTable("match_joins", {
  id: serial("id").primaryKey(),
  bookingId: integer("booking_id").notNull().references(() => bookings.id, { onDelete: 'cascade' }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  joinedAt: timestamp("joined_at").defaultNow(),
}, (t) => ({
  // Unique constraint prevents the same user from joining the same match twice
  uniqueJoiner: unique().on(t.bookingId, t.userId),
}));

// Reviews Table
export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  fieldId: integer("field_id").notNull().references(() => fields.id, { onDelete: 'cascade' }),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Wallet Transactions Table
export const walletTransactions = pgTable("wallet_transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  type: text("type", { enum: ["topup", "payment", "refund", "payout"] }).notNull(),
  description: text("description").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Notifications Table
export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type", { enum: ["booking", "match", "payment", "system"] }).default("system").notNull(),
  isRead: boolean("is_read").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Field Staff Table — Links staff users (staff role) to specific fields
export const fieldStaff = pgTable("field_staff", {
  id: serial("id").primaryKey(),
  fieldId: integer("field_id").notNull().references(() => fields.id, { onDelete: 'cascade' }),
  staffId: integer("staff_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  bookings: many(bookings),
  reviews: many(reviews),
  matchJoins: many(matchJoins),
  transactions: many(walletTransactions),
  notifications: many(notifications),
  fieldStaffAssignments: many(fieldStaff),
}));

export const fieldsRelations = relations(fields, ({ many }) => ({
  bookings: many(bookings),
  reviews: many(reviews),
  staffAssignments: many(fieldStaff),
}));

export const promotionsRelations = relations(promotions, ({ many }) => ({
  bookings: many(bookings),
  usages: many(promotionUsages),
}));

export const promotionUsagesRelations = relations(promotionUsages, ({ one }) => ({
  user: one(users, {
    fields: [promotionUsages.userId],
    references: [users.id],
  }),
  promotion: one(promotions, {
    fields: [promotionUsages.promoId],
    references: [promotions.id],
  }),
}));

export const bookingsRelations = relations(bookings, ({ one, many }) => ({
  user: one(users, {
    fields: [bookings.userId],
    references: [users.id],
  }),
  field: one(fields, {
    fields: [bookings.fieldId],
    references: [fields.id],
  }),
  promotion: one(promotions, {
    fields: [bookings.promoId],
    references: [promotions.id],
  }),
  joins: many(matchJoins),
  checkedInByUser: one(users, {
    fields: [bookings.checkedInBy],
    references: [users.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  user: one(users, {
    fields: [reviews.userId],
    references: [users.id],
  }),
  field: one(fields, {
    fields: [reviews.fieldId],
    references: [fields.id],
  }),
}));

export const matchJoinsRelations = relations(matchJoins, ({ one }) => ({
  booking: one(bookings, {
    fields: [matchJoins.bookingId],
    references: [bookings.id],
  }),
  user: one(users, {
    fields: [matchJoins.userId],
    references: [users.id],
  }),
}));

export const walletTransactionsRelations = relations(walletTransactions, ({ one }) => ({
  user: one(users, {
    fields: [walletTransactions.userId],
    references: [users.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));

export const fieldStaffRelations = relations(fieldStaff, ({ one }) => ({
  field: one(fields, {
    fields: [fieldStaff.fieldId],
    references: [fields.id],
  }),
  staff: one(users, {
    fields: [fieldStaff.staffId],
    references: [users.id],
  }),
}));

// Schemas
// Public Registration: Strict boundary to prevent privilege escalation or balance injection
export const registerUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  walletBalance: true,
  role: true,
  isEmailVerified: true,
}).extend({
  password: z.string().min(6, "Password must be at least 6 characters"),
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Invalid email address"),
});

// Internal Insert: Used by storage/seeding (includes all fields)
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });

export const insertFieldSchema = createInsertSchema(fields).omit({ id: true }).extend({
  pricePerHour: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid price format").refine(val => Number(val) > 0, "Price must be positive"),
  latitude: z.string().regex(/^-?\d+(\.\d+)?$/, "Invalid latitude").refine(val => Math.abs(Number(val)) <= 90, "Latitude must be between -90 and 90").optional(),
  longitude: z.string().regex(/^-?\d+(\.\d+)?$/, "Invalid longitude").refine(val => Math.abs(Number(val)) <= 180, "Longitude must be between -180 and 180").optional(),
});

export const insertPromotionSchema = createInsertSchema(promotions).omit({ id: true, usageCount: true }).extend({
  validFrom: z.preprocess((arg) => (typeof arg === "string" ? new Date(arg) : arg), z.date()),
  validUntil: z.preprocess((arg) => (typeof arg === "string" ? new Date(arg) : arg), z.date()),
  discountValue: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid discount value"),
});

export const insertBookingSchema = createInsertSchema(bookings).omit({
  id: true,
  createdAt: true,
  paymentStatus: true,
  totalPrice: true,
  isCheckedIn: true,
  checkedInAt: true,
  checkedInBy: true,
  joinedPlayersCount: true,
  paymentMethod: true,
}).extend({
  isOpenToJoin: z.boolean().optional(),
  maxPlayers: z.number().min(2, "Minimum 2 players").max(50, "Maximum 50 players").optional(),
  promoCode: z.string().optional(),
  paymentMethod: z.enum(paymentMethods).optional(),
  startTime: z.string().refine((val) => !isNaN(Date.parse(val)), "Invalid start time"),
  endTime: z.string().refine((val) => !isNaN(Date.parse(val)), "Invalid end time"),
}).refine(data => {
  const start = new Date(data.startTime);
  const end = new Date(data.endTime);
  return end > start;
}, { message: "End time must be after start time", path: ["endTime"] });

export const insertReviewSchema = createInsertSchema(reviews).omit({ id: true, createdAt: true }).extend({
  rating: z.number().min(1).max(5, "Rating must be between 1 and 5"),
});

export const insertWalletTransactionSchema = createInsertSchema(walletTransactions);
export const insertNotificationSchema = createInsertSchema(notifications);
export const insertFieldStaffSchema = createInsertSchema(fieldStaff);

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Field = typeof fields.$inferSelect;
export type InsertField = z.infer<typeof insertFieldSchema>;
export type Promotion = typeof promotions.$inferSelect;
export type InsertPromotion = z.infer<typeof insertPromotionSchema>;
export type PromotionUsage = typeof promotionUsages.$inferSelect;
export type InsertPromotionUsage = typeof promotionUsages.$inferInsert;
export type Booking = typeof bookings.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type MatchJoin = typeof matchJoins.$inferSelect;
export type InsertMatchJoin = typeof matchJoins.$inferInsert;
export type WalletTransaction = typeof walletTransactions.$inferSelect;
export type InsertWalletTransaction = typeof walletTransactions.$inferInsert;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;
export type FieldStaff = typeof fieldStaff.$inferSelect;
export type InsertFieldStaff = typeof fieldStaff.$inferInsert;

// API Types
export type LoginRequest = { username: string; password: string };
export type AuthResponse = User;

export type CreateBookingRequest = {
  fieldId: number;
  startTime: string; // ISO string
  endTime: string;   // ISO string
  promoCode?: string;
  paymentMethod?: (typeof paymentMethods)[number];
};

export type FieldAvailabilityResponse = {
  fieldId: number;
  date: string;
  availableSlots: { start: string; end: string }[];
};

