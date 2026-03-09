import { users, fields, bookings, reviews, matchJoins, promotions, promotionUsages, walletTransactions, notifications, fieldStaff, type User, type InsertUser, type Field, type InsertField, type Booking, type InsertBooking, type Review, type InsertReview, type Promotion, type InsertPromotion, type WalletTransaction, type InsertWalletTransaction, type Notification, type InsertNotification, type FieldStaff, type InsertFieldStaff } from "@shared/schema";
import { db } from "./db";
import { eq, and, or, lt, gt, ne, gte, lte, sql } from "drizzle-orm";
import { hashPassword } from "./crypto";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, user: Partial<InsertUser>): Promise<User | undefined>;

  // Fields
  getFields(): Promise<Field[]>;
  getField(id: number): Promise<Field | undefined>;
  createField(field: InsertField): Promise<Field>;
  updateField(id: number, field: Partial<InsertField>): Promise<Field | undefined>;
  deleteField(id: number): Promise<boolean>;

  // Bookings
  getBookings(): Promise<Booking[]>;
  getBookingsByField(fieldId: number): Promise<Booking[]>;
  getBookingsByUser(userId: number): Promise<Booking[]>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  getBooking(id: number): Promise<Booking | undefined>;

  // Wallet
  updateWalletBalance(userId: number, amount: string, transaction?: { type: WalletTransaction["type"]; description: string }): Promise<User>;
  getTransactions(userId: number): Promise<WalletTransaction[]>;

  // Notifications
  getNotifications(userId: number): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationRead(id: number, userId: number): Promise<void>;

  // Reviews
  createReview(review: InsertReview): Promise<Review>;
  getReviewsByField(fieldId: number): Promise<Review[]>;

  // Hardening: Booking Management
  cancelBooking(bookingId: number, userId: number): Promise<Booking>;

  // Matchmaking
  getOpenMatches(): Promise<any[]>;
  joinMatch(bookingId: number, userId: number): Promise<Booking>;
  leaveMatch(bookingId: number, userId: number): Promise<Booking>;

  // Analytics
  getAdminStats(): Promise<any>;
  getPublicStats(): Promise<{ fieldCount: number; userCount: number }>;

  // Promotion Management
  getPromotionByCode(code: string): Promise<Promotion | undefined>;

  // Email Verification
  verifyUserEmail(userId: number): Promise<User>;

  // Promotions Management (Admin)
  createPromotion(promo: InsertPromotion): Promise<Promotion>;
  updatePromotion(id: number, promo: Partial<InsertPromotion>): Promise<Promotion | undefined>;

  // Manager & Staff Roles
  getManagerStats(managerId: number): Promise<any>;
  getFieldsByManager(managerId: number): Promise<Field[]>;
  getFieldStaff(fieldId: number): Promise<User[]>;
  assignFieldStaff(fieldId: number, staffId: number): Promise<FieldStaff>;
  removeFieldStaff(fieldId: number, staffId: number): Promise<boolean>;
  getStaffFields(staffId: number): Promise<Field[]>;
  checkInBooking(bookingId: number, staffId: number): Promise<Booking>;
}


export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const hashed = await hashPassword(insertUser.password);
    const [user] = await db.insert(users).values({ ...insertUser, password: hashed, isEmailVerified: true }).returning();
    return user;
  }

  async updateUser(id: number, userData: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db.update(users).set(userData).where(eq(users.id, id)).returning();
    return user;
  }

  async getFields(): Promise<Field[]> {
    return await db.select().from(fields);
  }

  async getField(id: number): Promise<Field | undefined> {
    const [field] = await db.select().from(fields).where(eq(fields.id, id));
    return field;
  }


  async createField(field: InsertField): Promise<Field> {
    const [newField] = await db.insert(fields).values(field).returning();
    return newField;
  }

  async getBookings(): Promise<any[]> {
    return await db.query.bookings.findMany({
      with: { field: true }
    });
  }

  async getBookingsByField(fieldId: number): Promise<any[]> {
    return await db.query.bookings.findMany({
      where: eq(bookings.fieldId, fieldId),
      with: { field: true }
    });
  }

  // ── Financial Precision Helpers ──────────────────────────────────────────
  private toCents(val: string | number): number {
    return Math.round(Number(val) * 100);
  }

  private fromCents(val: number): string {
    return (val / 100).toFixed(2);
  }

  async createBooking(booking: InsertBooking): Promise<Booking> {
    return await db.transaction(async (tx) => {
      // 0. Verify User and Field
      const [user] = await tx.select().from(users).where(eq(users.id, booking.userId)).for('update');
      if (!user) throw new Error("User not found");

      // Email verification bypass requested by user
      // if (!user.isEmailVerified) {
      //   throw new Error("Email verification required to book pitches");
      // }

      const [field] = await tx.select().from(fields).where(eq(fields.id, booking.fieldId)).for('update');
      if (!field) throw new Error("Field not found");
      if (field.isMaintenance) throw new Error("Field is currently under maintenance");

      // 1. Time Sanity Checks
      const start = new Date(booking.startTime);
      const end = new Date(booking.endTime);

      if (start.getTime() < Date.now()) {
        throw new Error("Cannot book in the past");
      }
      if (end.getTime() <= start.getTime()) {
        throw new Error("End time must be after start time");
      }

      const durationHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
      if (durationHours < 1 || durationHours > 6) {
        throw new Error("Booking duration must be between 1 and 6 hours");
      }

      // 2. Conflict check
      const conflicts = await tx.select().from(bookings).where(
        and(
          eq(bookings.fieldId, booking.fieldId),
          ne(bookings.status, "cancelled"),
          and(
            lt(bookings.startTime, end),
            gt(bookings.endTime, start)
          )
        )
      );

      if (conflicts.length > 0) {
        throw new Error("Conflict: Time slot already booked");
      }

      // 3. Server-side Price Calculation (Cents-based)
      let pricePerHourCents = this.toCents(field.pricePerHour);
      let totalPriceCents = Math.round(pricePerHourCents * durationHours);
      let promoId: number | undefined;

      if (booking.promoCode) {
        const [promo] = await tx.select().from(promotions).where(
          and(
            eq(promotions.code, booking.promoCode),
            eq(promotions.isActive, true),
            lte(promotions.validFrom, new Date()),
            gte(promotions.validUntil, new Date())
          )
        ).for('update');

        if (!promo) throw new Error("Invalid or expired promotion code");

        if (promo.usageLimit !== null && promo.usageCount >= promo.usageLimit) {
          throw new Error("Promotion code usage limit reached");
        }

        const [existingUsage] = await tx.select().from(promotionUsages)
          .where(and(eq(promotionUsages.userId, user.id), eq(promotionUsages.promoId, promo.id)));

        if (existingUsage) {
          throw new Error("You have already used this promotion code");
        }

        promoId = promo.id;
        if (promo.discountType === "percentage") {
          totalPriceCents = Math.round(totalPriceCents * (1 - Number(promo.discountValue) / 100));
        } else {
          totalPriceCents = Math.max(0, totalPriceCents - this.toCents(promo.discountValue));
        }

        await tx.insert(promotionUsages).values({ userId: user.id, promoId: promo.id });
        await tx.update(promotions)
          .set({ usageCount: promo.usageCount + 1 })
          .where(eq(promotions.id, promo.id));
      }

      // 4. Check & Deduct Balance (Only if not Cash)
      if (booking.paymentMethod !== "cash") {
        const currentBalanceCents = this.toCents(user.walletBalance);
        if (currentBalanceCents < totalPriceCents) {
          throw new Error(`Insufficient balance. Need $${this.fromCents(totalPriceCents)}`);
        }

        // 5. Deduct Balance
        await tx.update(users)
          .set({ walletBalance: this.fromCents(currentBalanceCents - totalPriceCents) })
          .where(eq(users.id, user.id));

        // 5.1 Log Transaction
        await tx.insert(walletTransactions).values({
          userId: user.id,
          amount: `-${this.fromCents(totalPriceCents)}`,
          type: "payment",
          description: `Booking for ${field.name}`,
        });
      }

      // 6. Create Booking
      const [newBooking] = await tx.insert(bookings).values({
        userId: booking.userId,
        fieldId: booking.fieldId,
        startTime: start,
        endTime: end,
        status: booking.status || "confirmed",
        totalPrice: this.fromCents(totalPriceCents),
        paymentStatus: booking.paymentMethod === "cash" ? "pending" : "paid",
        paymentMethod: booking.paymentMethod || "cash",
        isOpenToJoin: booking.isOpenToJoin || false,
        maxPlayers: booking.maxPlayers || 10,
        joinedPlayersCount: 1,
        promoId: promoId,
      }).returning();

      // 6.1 Create Notification
      await tx.insert(notifications).values({
        userId: user.id,
        title: "Booking Confirmed",
        message: `Your booking for ${field.name} is confirmed for ${new Date(booking.startTime).toLocaleString()}.`,
        type: "booking",
      });

      return newBooking;
    });
  }

  async getBooking(id: number): Promise<Booking | undefined> {
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, id));
    return booking;
  }

  async getBookingsByUser(userId: number): Promise<any[]> {
    return await db.query.bookings.findMany({
      where: eq(bookings.userId, userId),
      with: { field: true }
    });
  }

  async updateWalletBalance(userId: number, amount: string, transaction?: { type: WalletTransaction["type"]; description: string }): Promise<User> {
    return await db.transaction(async (tx) => {
      const [user] = await tx.select().from(users).where(eq(users.id, userId)).for('update');
      if (!user) throw new Error("User not found");

      const newBalance = this.fromCents(this.toCents(user.walletBalance) + this.toCents(amount));
      const [updatedUser] = await tx.update(users)
        .set({ walletBalance: newBalance })
        .where(eq(users.id, userId))
        .returning();

      if (transaction) {
        await tx.insert(walletTransactions).values({
          userId,
          amount,
          type: transaction.type,
          description: transaction.description,
        });
      }
      return updatedUser;
    });
  }

  async getTransactions(userId: number): Promise<WalletTransaction[]> {
    return await db.select().from(walletTransactions).where(eq(walletTransactions.userId, userId)).orderBy(sql`${walletTransactions.createdAt} DESC`);
  }

  async getNotifications(userId: number): Promise<Notification[]> {
    return await db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(sql`${notifications.createdAt} DESC`);
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [notif] = await db.insert(notifications).values({ ...notification, isRead: false }).returning();
    return notif;
  }

  async markNotificationRead(id: number, userId: number): Promise<void> {
    await db.update(notifications)
      .set({ isRead: true })
      .where(and(eq(notifications.id, id), eq(notifications.userId, userId)));
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    return newReview;
  }

  async getReviewsByField(fieldId: number): Promise<Review[]> {
    return await db.select().from(reviews).where(eq(reviews.fieldId, fieldId));
  }

  async updateField(id: number, fieldData: Partial<InsertField>): Promise<Field | undefined> {
    const [updatedField] = await db.update(fields)
      .set(fieldData)
      .where(eq(fields.id, id))
      .returning();
    return updatedField;
  }

  async deleteField(id: number): Promise<boolean> {
    return await db.transaction(async (tx) => {
      // 1. Lock on field to prevent concurrent bookings
      const [field] = await tx.select().from(fields).where(eq(fields.id, id)).for('update');
      if (!field) throw new Error("Field not found");

      // 2. Only block deletion if there are NON-cancelled bookings in the future
      const activeBookings = await tx.select().from(bookings).where(
        and(
          eq(bookings.fieldId, id),
          ne(bookings.status, "cancelled"),
          gte(bookings.endTime, new Date())
        )
      );
      if (activeBookings.length > 0) {
        throw new Error("Cannot delete field with active or future bookings. Cancel the bookings or wait for them to finish.");
      }

      const [deleted] = await tx.delete(fields).where(eq(fields.id, id)).returning();
      return !!deleted;
    });
  }

  async cancelBooking(bookingId: number, userId: number): Promise<Booking> {
    return await db.transaction(async (tx) => {
      const [booking] = await tx.select().from(bookings)
        .where(and(eq(bookings.id, bookingId), eq(bookings.userId, userId)))
        .for('update');

      if (!booking) throw new Error("Booking not found");
      if (booking.status === "cancelled") throw new Error("Already cancelled");
      if (booking.status === "completed") throw new Error("Cannot cancel a completed booking");

      const now = new Date();
      if (new Date(booking.startTime) < now) {
        throw new Error("Cannot cancel a past or ongoing booking");
      }

      const startTime = new Date(booking.startTime);
      const diffHours = (startTime.getTime() - now.getTime()) / (1000 * 60 * 60);
      const refundMultiplier = diffHours >= 24 ? 1.0 : 0.5;

      let totalJoinerRefundsCents = 0;
      if (booking.isOpenToJoin) {
        const joiners = await tx.select().from(matchJoins).where(eq(matchJoins.bookingId, bookingId));
        const pricePerPlayerCents = Math.floor(this.toCents(booking.totalPrice) / (booking.maxPlayers ?? 1));

        for (const join of joiners) {
          const [player] = await tx.select().from(users).where(eq(users.id, join.userId)).for('update');
          if (player) {
            // Joiners are ALWAYS refunded from escrowBalance, not the host's wallet.
            const playerNewBal = this.fromCents(this.toCents(player.walletBalance) + pricePerPlayerCents);
            await tx.update(users).set({ walletBalance: playerNewBal }).where(eq(users.id, player.id));

            await tx.insert(walletTransactions).values({
              userId: player.id,
              amount: this.fromCents(pricePerPlayerCents),
              type: "refund",
              description: `Refund for cancelled match #${bookingId}`,
            });

            totalJoinerRefundsCents += pricePerPlayerCents;
          }
        }
        await tx.delete(matchJoins).where(eq(matchJoins.bookingId, bookingId));
      }

      if (booking.promoId) {
        await tx.delete(promotionUsages)
          .where(and(eq(promotionUsages.userId, userId), eq(promotionUsages.promoId, booking.promoId)));

        const [promo] = await tx.select().from(promotions).where(eq(promotions.id, booking.promoId)).for('update');
        if (promo) {
          await tx.update(promotions)
            .set({ usageCount: Math.max(0, promo.usageCount - 1) })
            .where(eq(promotions.id, promo.id));
        }
      }

      const [host] = await tx.select().from(users).where(eq(users.id, userId)).for('update');
      if (!host) throw new Error("Host not found");

      // --- Financial Hardening: Host Refund ---
      const isCash = booking.paymentMethod === "cash";
      let hostCreditsCents = isCash ? 0 : Math.round(this.toCents(booking.totalPrice) * refundMultiplier);

      // --- Escrow Integrity: Award leftover penalties to host ---
      // If any escrow remains (e.g. from late joiner exits), it belongs to the host.
      const remainingEscrowCents = this.toCents(booking.escrowBalance) - totalJoinerRefundsCents;
      if (remainingEscrowCents > 0) {
        hostCreditsCents += remainingEscrowCents;
      }

      if (hostCreditsCents > 0) {
        const hostCurrentCents = this.toCents(host.walletBalance);
        await tx.update(users)
          .set({ walletBalance: this.fromCents(hostCurrentCents + hostCreditsCents) })
          .where(eq(users.id, userId));

        await tx.insert(walletTransactions).values({
          userId,
          amount: this.fromCents(hostCreditsCents),
          type: "refund",
          description: `Credit for cancellation of booking #${bookingId}${remainingEscrowCents > 0 ? " (includes joiner penalties)" : ""}`,
        });
      }

      // 4.2 Host Notification
      await tx.insert(notifications).values({
        userId,
        title: "Booking Cancelled",
        message: `Your booking #${bookingId} has been cancelled.${hostCreditsCents > 0 ? ` Total credit: $${this.fromCents(hostCreditsCents)}.` : ""} Joiners refunded from escrow.`,
        type: "booking",
      });

      const [updated] = await tx.update(bookings)
        .set({ status: "cancelled", joinedPlayersCount: 0, escrowBalance: "0.00" })
        .where(eq(bookings.id, bookingId))
        .returning();

      return updated;
    });
  }

  async getOpenMatches(): Promise<any[]> {
    const results = await db.query.bookings.findMany({
      where: and(
        eq(bookings.isOpenToJoin, true),
        eq(bookings.status, "confirmed"),
        gt(bookings.startTime, new Date())
      ),
      with: {
        field: true,
        joins: true,
        // Security: Only select public-safe user fields
        user: { columns: { id: true, name: true } }
      }
    });

    return results.map((m) => ({
      ...m,
      joinerIds: m.joins.map(j => j.userId)
    }));
  }

  async joinMatch(bookingId: number, userId: number): Promise<Booking> {
    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      throw new Error("Invalid match ID");
    }

    return await db.transaction(async (tx) => {
      const [booking] = await tx.select().from(bookings).where(eq(bookings.id, bookingId)).for('update');

      if (!booking) throw new Error("Match not found");
      if (booking.status !== "confirmed") throw new Error(`Cannot join match with status: ${booking.status}`);
      if (!booking.isOpenToJoin) throw new Error("This booking is not open to join");
      if (booking.userId === userId) throw new Error("Host cannot join their own match");
      if (new Date(booking.startTime) < new Date()) throw new Error("Match has already started");

      const [user] = await tx.select().from(users).where(eq(users.id, userId)).for('update');
      if (!user) throw new Error("User not found");

      const maxPlayers = booking.maxPlayers ?? 10;
      const currentCount = booking.joinedPlayersCount ?? 1;
      if (currentCount >= maxPlayers) throw new Error("Match full");

      const existingJoin = await tx.select().from(matchJoins)
        .where(and(eq(matchJoins.bookingId, bookingId), eq(matchJoins.userId, userId)));
      if (existingJoin.length > 0) throw new Error("Already joined");

      const pricePerPlayerCents = Math.floor(this.toCents(booking.totalPrice) / maxPlayers);
      if (this.toCents(user.walletBalance) < pricePerPlayerCents) {
        throw new Error(`Insufficient balance. Need $${this.fromCents(pricePerPlayerCents)}`);
      }

      // ── System Escrow Implementation ──
      // Instead of crediting the host immediately, we hold funds in the booking's escrow balance.
      // This ensures joiners can always leave (and get refunded) without relying on host liquidity.

      await tx.update(users)
        .set({ walletBalance: this.fromCents(this.toCents(user.walletBalance) - pricePerPlayerCents) })
        .where(eq(users.id, userId));

      await tx.insert(matchJoins).values({ bookingId, userId });

      // Log the Joiner's payment
      await tx.insert(walletTransactions).values({
        userId,
        amount: `-${this.fromCents(pricePerPlayerCents)}`,
        type: "payment",
        description: `Joined match #${bookingId}`,
      });

      await tx.insert(notifications).values({
        userId,
        title: "Match Joined",
        message: `You successfully joined match #${bookingId}. $${this.fromCents(pricePerPlayerCents)} held in system escrow.`,
        type: "match",
      });

      // Update the booking: Incremented player count AND escrow balance
      const newEscrowBalance = this.fromCents(this.toCents(booking.escrowBalance) + pricePerPlayerCents);
      const [finalUpdated] = await tx.update(bookings)
        .set({
          joinedPlayersCount: currentCount + 1,
          escrowBalance: newEscrowBalance
        })
        .where(eq(bookings.id, bookingId))
        .returning();

      // Notify host that someone joined (but money is in escrow)
      const [host] = await tx.select().from(users).where(eq(users.id, booking.userId));
      if (host) {
        await tx.insert(notifications).values({
          userId: host.id,
          title: "New Player Join",
          message: `${user.name} joined match #${bookingId}. $${this.fromCents(pricePerPlayerCents)} added to escrow (released on completion).`,
          type: "match",
        });
      }

      return finalUpdated;
    });
  }

  async leaveMatch(bookingId: number, userId: number): Promise<Booking> {
    return await db.transaction(async (tx) => {
      const [booking] = await tx.select().from(bookings).where(eq(bookings.id, bookingId)).for('update');

      if (!booking) throw new Error("Match not found");
      if (booking.status !== "confirmed") throw new Error("Can only leave active matches");
      if (new Date(booking.startTime) < new Date()) throw new Error("Match has already started or finished");

      const [existingJoin] = await tx.select().from(matchJoins)
        .where(and(eq(matchJoins.bookingId, bookingId), eq(matchJoins.userId, userId)))
        .for('update');

      if (!existingJoin) throw new Error("Not part of match");

      const now = new Date();
      const startTime = new Date(booking.startTime);
      const diffHours = (startTime.getTime() - now.getTime()) / (1000 * 60 * 60);
      const refundMultiplier = diffHours >= 24 ? 1.0 : 0.5;

      // --- No Bankruptcy Guard Needed in Escrow Model ---
      // Refunds come from the system-held escrow balance, not the host's wallet.
      const pricePerPlayerCents = Math.floor(this.toCents(booking.totalPrice) / (booking.maxPlayers ?? 1));
      const refundAmountCents = Math.round(pricePerPlayerCents * refundMultiplier);

      if (this.toCents(booking.escrowBalance) < refundAmountCents) {
        // Fallback for safety, though theoretically impossible if data is consistent
        throw new Error("Critical: Escrow imbalance. Contact support.");
      }

      // 1. Credit Player
      const [player] = await tx.select().from(users).where(eq(users.id, userId)).for('update');
      if (player) {
        await tx.update(users)
          .set({ walletBalance: this.fromCents(this.toCents(player.walletBalance) + refundAmountCents) })
          .where(eq(users.id, userId));
      }

      // 2. Remove Join Record
      await tx.delete(matchJoins).where(eq(matchJoins.id, existingJoin.id));

      // 3. Update Booking Escrow and Count
      const remainingEscrowCents = this.toCents(booking.escrowBalance) - pricePerPlayerCents;
      // Note: we always deduct the FULL contribution from escrow, even if only part is refunded to user (late fee)
      // The "late fee" remains in escrow to be released to the host eventually as penalty payment.

      const [leftUpdated] = await tx.update(bookings)
        .set({
          joinedPlayersCount: Math.max(1, (booking.joinedPlayersCount ?? 2) - 1),
          escrowBalance: this.fromCents(remainingEscrowCents + (pricePerPlayerCents - refundAmountCents))
        })
        .where(eq(bookings.id, bookingId))
        .returning();

      // 4. Notifications & Logs
      await tx.insert(walletTransactions).values({
        userId,
        amount: this.fromCents(refundAmountCents),
        type: "refund",
        description: `Left match #${bookingId}${refundMultiplier < 1 ? " (50% late refund)" : ""}`,
      });

      const [host] = await tx.select().from(users).where(eq(users.id, booking.userId));
      if (host) {
        await tx.insert(notifications).values({
          userId: host.id,
          title: "Player Left Match",
          message: `A player left match #${bookingId}. Refund processed from escrow.`,
          type: "match",
        });
      }

      await tx.insert(notifications).values({
        userId,
        title: "Left Match",
        message: `You left match #${bookingId}. ${refundMultiplier < 1 ? "Partial refund" : "Full refund"} of $${this.fromCents(refundAmountCents)} processed.`,
        type: "match",
      });

      return leftUpdated;
    });
  }

  async getAdminStats(): Promise<any> {
    // 1. Scalar Stats using SQL Aggregations
    const [statsResult] = await db
      .select({
        totalRevenue: sql<string>`COALESCE(SUM(CAST(${bookings.totalPrice} AS NUMERIC)), 0)`,
        totalBookings: sql<number>`COUNT(${bookings.id})`,
      })
      .from(bookings)
      .where(or(eq(bookings.status, "confirmed"), eq(bookings.status, "completed")));

    const [userStats] = await db.select({ count: sql<number>`COUNT(*)` }).from(users);
    const [fieldStats] = await db.select({ count: sql<number>`COUNT(*)` }).from(fields).where(eq(fields.isMaintenance, false));

    // 2. Chart Data: Weekly volume grouped by day
    // We fetch counts for each day directly via SQL grouping
    const weeklyData = await db
      .select({
        dayIndex: sql<number>`EXTRACT(DOW FROM ${bookings.startTime})`,
        count: sql<number>`COUNT(*)`
      })
      .from(bookings)
      .where(and(
        or(eq(bookings.status, "confirmed"), eq(bookings.status, "completed")),
        sql`${bookings.startTime} >= CURRENT_DATE - INTERVAL '7 days'`
      ))
      .groupBy(sql`EXTRACT(DOW FROM ${bookings.startTime})`);

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const chartData = days.map((name, i) => ({
      name,
      bookings: weeklyData.find(w => Math.floor(w.dayIndex) === i)?.count || 0
    }));

    // 3. Recent Activity (Keep as is, already limited to 5)
    const recentActivity = await db.query.bookings.findMany({
      where: ne(bookings.status, "cancelled"),
      orderBy: (bookings, { desc }) => [desc(bookings.createdAt)],
      limit: 5,
      with: { user: true, field: true }
    });

    const formattedActivity = recentActivity.map(a => ({
      userName: a.user?.name || "Unknown",
      userInitials: a.user?.name ? a.user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase() : "??",
      fieldName: a.field?.name || "Field",
      amount: a.totalPrice,
      time: a.createdAt
    }));

    return {
      totalRevenue: Number(statsResult?.totalRevenue || 0).toFixed(2),
      totalBookings: statsResult?.totalBookings || 0,
      totalUsers: userStats?.count || 0,
      activeFields: fieldStats?.count || 0,
      chartData,
      recentActivity: formattedActivity
    };
  }

  async getPublicStats(): Promise<{ fieldCount: number; userCount: number }> {
    const [userStats] = await db.select({ count: sql<number>`COUNT(*)` }).from(users);
    const [fieldStats] = await db.select({ count: sql<number>`COUNT(*)` }).from(fields).where(eq(fields.isMaintenance, false));
    return {
      fieldCount: fieldStats?.count || 0,
      userCount: userStats?.count || 0
    };
  }

  async getPromotionByCode(code: string): Promise<Promotion | undefined> {
    const [promo] = await db.select().from(promotions).where(
      and(
        eq(promotions.code, code),
        eq(promotions.isActive, true),
        lte(promotions.validFrom, new Date()),
        gte(promotions.validUntil, new Date())
      )
    );
    return promo;
  }

  async verifyUserEmail(userId: number): Promise<User> {
    const [user] = await db.update(users)
      .set({ isEmailVerified: true })
      .where(eq(users.id, userId))
      .returning();
    if (!user) throw new Error("User not found");
    return user;
  }

  async createPromotion(promo: InsertPromotion): Promise<Promotion> {
    const [newPromo] = await db.insert(promotions).values(promo).returning();
    return newPromo;
  }

  async updatePromotion(id: number, promoData: Partial<InsertPromotion>): Promise<Promotion | undefined> {
    const [updated] = await db.update(promotions)
      .set(promoData)
      .where(eq(promotions.id, id))
      .returning();
    return updated;
  }

  // ── Manager & Staff Roles ──

  async getManagerStats(managerId: number): Promise<any> {
    const managerFields = await db.select({ id: fields.id }).from(fields).where(eq(fields.managerId, managerId));
    const fieldIds = managerFields.map(f => f.id);

    if (fieldIds.length === 0) {
      return { totalRevenue: "0.00", totalBookings: 0, fieldCount: 0 };
    }

    const [stats] = await db.select({
      totalRevenue: sql<string>`COALESCE(SUM(${bookings.totalPrice}), 0)`,
      totalBookings: sql<number>`COUNT(*)`,
    }).from(bookings).where(and(sql`${bookings.fieldId} IN ${fieldIds}`, eq(bookings.status, "confirmed")));

    return {
      ...stats,
      fieldCount: fieldIds.length,
    };
  }

  async getFieldsByManager(managerId: number): Promise<Field[]> {
    return await db.select().from(fields).where(eq(fields.managerId, managerId));
  }

  async getFieldStaff(fieldId: number): Promise<User[]> {
    const results = await db.select({ user: users })
      .from(fieldStaff)
      .innerJoin(users, eq(fieldStaff.staffId, users.id))
      .where(eq(fieldStaff.fieldId, fieldId));
    return results.map(r => r.user);
  }

  async assignFieldStaff(fieldId: number, staffId: number): Promise<FieldStaff> {
    return await db.transaction(async (tx) => {
      // 1. Verify user role
      const [user] = await tx.select().from(users).where(eq(users.id, staffId));
      if (!user || (user.role !== "staff" && user.role !== "manager" && user.role !== "admin")) {
        throw new Error("Only users with Staff or Manager roles can be assigned to fields");
      }

      // 2. Check for unique constraint (Upsert equivalent)
      const [existing] = await tx.select().from(fieldStaff)
        .where(and(eq(fieldStaff.fieldId, fieldId), eq(fieldStaff.staffId, staffId)));

      if (existing) return existing;

      const [assignment] = await tx.insert(fieldStaff)
        .values({ fieldId, staffId })
        .returning();
      return assignment;
    });
  }

  async removeFieldStaff(fieldId: number, staffId: number): Promise<boolean> {
    const result = await db.delete(fieldStaff)
      .where(and(eq(fieldStaff.fieldId, fieldId), eq(fieldStaff.staffId, staffId)));
    return true;
  }

  async getStaffFields(staffId: number): Promise<Field[]> {
    const results = await db.select({ field: fields })
      .from(fieldStaff)
      .innerJoin(fields, eq(fieldStaff.fieldId, fields.id))
      .where(eq(fieldStaff.staffId, staffId));
    return results.map(r => r.field);
  }

  async checkInBooking(bookingId: number, staffId: number): Promise<Booking> {
    return await db.transaction(async (tx) => {
      // 1. Precise Locking: Prevent cancellation while checking in
      const [booking] = await tx.select().from(bookings).where(eq(bookings.id, bookingId)).for('update');
      if (!booking) throw new Error("Booking not found");

      // 2. Authorization Deep Check (MUST be before idempotency checks to prevent leak)
      const [assignment] = await tx.select().from(fieldStaff)
        .where(and(eq(fieldStaff.fieldId, booking.fieldId), eq(fieldStaff.staffId, staffId)));

      const [field] = await tx.select().from(fields).where(eq(fields.id, booking.fieldId));
      const isOwner = field?.managerId === staffId;
      const [actor] = await tx.select().from(users).where(eq(users.id, staffId));
      const isAdmin = actor?.role === "admin";

      if (!assignment && !isOwner && !isAdmin) {
        throw new Error("Unauthorized: You are disallowed from managing this specific pitch");
      }

      // 3. Idempotency Checks (Only after authorization)
      if (booking.status === "completed") return booking;
      if (booking.isCheckedIn) return booking;

      if (booking.status !== "confirmed") throw new Error(`Cannot check-in booking with status: ${booking.status}`);

      // 4. Release Escrowed Funds to Host (if any)
      if (this.toCents(booking.escrowBalance) > 0) {
        const [host] = await tx.select().from(users).where(eq(users.id, booking.userId)).for('update');
        if (host) {
          const escrowAmount = booking.escrowBalance;
          const newHostBal = this.fromCents(this.toCents(host.walletBalance) + this.toCents(escrowAmount));

          await tx.update(users).set({ walletBalance: newHostBal }).where(eq(users.id, host.id));

          await tx.insert(walletTransactions).values({
            userId: host.id,
            amount: escrowAmount,
            type: "payout",
            description: `Escrow release for completed match #${bookingId}`,
          });

          await tx.insert(notifications).values({
            userId: host.id,
            title: "Funds Released",
            message: `Match #${bookingId} completed. $${escrowAmount} has been released from escrow to your wallet.`,
            type: "payment",
          });
        }
      }

      const [completedUpdated] = await tx.update(bookings)
        .set({
          isCheckedIn: true,
          checkedInAt: new Date(),
          checkedInBy: staffId,
          status: "completed",
          paymentStatus: "paid", // Confirm payment on check-in
          escrowBalance: "0.00" // Reset escrow after release
        })
        .where(eq(bookings.id, bookingId))
        .returning();

      return completedUpdated;
    });
  }
}

export const storage = new DatabaseStorage();
