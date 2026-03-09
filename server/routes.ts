import type { Express, Request, Response, NextFunction } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { registerUserSchema, insertFieldSchema, insertPromotionSchema, promotions, type User } from "@shared/schema";
import { comparePasswords, hashPassword } from "./crypto";
import { db } from "./db";



export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Auth Routes
  app.post(api.auth.register.path, async (req, res) => {
    try {
      const userData = registerUserSchema.parse(req.body);
      const existing = await storage.getUserByUsername(userData.username);
      if (existing) {
        return res.status(400).json({ message: "Username already exists" });
      }
      // Security Hardening: Force role to 'customer' to prevent privilege escalation
      const user = await storage.createUser({ ...userData, role: "customer" });

      // Welcome Notification
      await storage.createNotification({
        userId: user.id,
        title: "Welcome to Field-Booker!",
        message: "Your account has been created successfully. You can now browse fields and book matches.",
        type: "system",
      });

      // Log user in automatically
      req.session.userId = user.id;
      res.status(201).json(stripPassword(user));
    } catch (e) {
      if (e instanceof z.ZodError) {
        res.status(400).json(e.errors);
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.post(api.auth.login.path, async (req, res) => {
    try {
      const { username, password } = req.body;
      if (!username || typeof username !== "string" || !username.trim()) {
        return res.status(400).json({ message: "Username is required" });
      }
      if (!password || typeof password !== "string" || !password.trim()) {
        return res.status(400).json({ message: "Password is required" });
      }
      const user = await storage.getUserByUsername(username);
      if (!user || !(await comparePasswords(password, user.password))) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      req.session.userId = user.id;
      res.json(stripPassword(user));
    } catch (e: any) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.session.destroy(() => {
      res.sendStatus(200);
    });
  });

  app.get(api.auth.me.path, async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.sendStatus(401);
    }
    const user = await storage.getUser(req.user!.id);
    if (!user) return res.sendStatus(401);
    res.json(stripPassword(user));
  });

  app.patch("/api/user", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    try {
      const u = req.user as any;
      const updateData = z.object({
        name: z.string().min(2).optional(),
        email: z.string().email().optional(),
        phone: z.string().optional(),
      }).parse(req.body);

      const updated = await storage.updateUser(u.id, updateData);
      if (!updated) return res.status(404).json({ message: "User not found" });
      res.json(stripPassword(updated));
    } catch (e) {
      if (e instanceof z.ZodError) {
        res.status(400).json(e.errors);
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  // Role Middleware
  // Helper to strip sensitive data from user objects
  function stripPassword(user: User) {
    const { password, ...rest } = user;
    return rest;
  }

  const isAdmin = (req: Request, res: Response, next: NextFunction) => {
    if (req.isAuthenticated() && req.user.role === "admin") return next();
    res.status(403).json({ message: "Forbidden: Admin access required" });
  };

  const isManager = (req: Request, res: Response, next: NextFunction) => {
    if (req.isAuthenticated() && (req.user.role === "manager" || req.user.role === "admin")) return next();
    res.status(403).json({ message: "Forbidden: Manager access required" });
  };

  const isStaff = (req: Request, res: Response, next: NextFunction) => {
    if (req.isAuthenticated() && (req.user.role === "staff" || req.user.role === "manager" || req.user.role === "admin")) return next();
    res.status(403).json({ message: "Forbidden: Staff access required" });
  };

  // Public Stats Route
  app.get("/api/stats/public", async (req, res) => {
    try {
      const stats = await storage.getPublicStats();
      res.json(stats);
    } catch (e: any) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // Auth: Email Verification Simulation
  app.post("/api/auth/verify-email", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    try {
      const user = await storage.verifyUserEmail(req.user!.id);
      res.json(stripPassword(user));
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  // Promotions: Validation Route
  app.post("/api/promotions/validate", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const { code } = req.body;
    if (!code) return res.status(400).json({ message: "Promotion code is required" });

    const promo = await storage.getPromotionByCode(code);
    if (!promo) return res.status(404).json({ message: "Invalid or expired promotion code" });

    // Security: Return only client-safe fields, not internal counters
    res.json({
      code: promo.code,
      discountType: promo.discountType,
      discountValue: promo.discountValue,
      validUntil: promo.validUntil,
    });
  });

  // Promotions: Admin Management
  app.get("/api/admin/promotions", isAdmin, async (req, res) => {
    const promos = await db.select().from(promotions);
    res.json(promos);
  });

  app.post("/api/admin/promotions", isAdmin, async (req, res) => {
    try {
      const promoData = insertPromotionSchema.parse(req.body);
      const promo = await storage.createPromotion(promoData);
      res.status(201).json(promo);
    } catch (e) {
      if (e instanceof z.ZodError) {
        res.status(400).json(e.errors);
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.patch("/api/admin/promotions/:id", isAdmin, async (req, res) => {
    const id = parseInt(req.params.id as string);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
    try {
      const promoData = insertPromotionSchema.partial().parse(req.body);
      const promo = await storage.updatePromotion(id, promoData);
      if (!promo) return res.status(404).json({ message: "Not found" });
      res.json(promo);
    } catch (e) {
      if (e instanceof z.ZodError) {
        res.status(400).json(e.errors);
      } else {
        res.status(400).json({ message: e instanceof Error ? e.message : "Internal Server Error" });
      }
    }
  });

  app.get("/api/admin/stats", isAdmin, async (req, res) => {
    try {
      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (e: any) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // Fields Routes
  app.get(api.fields.list.path, async (req, res) => {
    // Privacy Hardening: Strict multi-tenant isolation
    if (req.isAuthenticated()) {
      const u = req.user as any;
      if (u.role === "manager") {
        // Managers ONLY see their owned fields
        const managerFields = await storage.getFieldsByManager(u.id);
        return res.json(managerFields);
      } else if (u.role === "admin") {
        // Admins see everything
        const allFields = await storage.getFields();
        return res.json(allFields);
      }
    }
    // Public/Customers see all fields (Dashboard view)
    const activeFields = await storage.getFields();
    res.json(activeFields);
  });

  app.get(api.fields.get.path, async (req, res) => {
    const id = parseInt(req.params.id as string);
    if (isNaN(id) || id <= 0) return res.status(400).json({ message: "Invalid field ID" });
    const field = await storage.getField(id);
    if (!field) return res.status(404).json({ message: "Field not found" });
    res.json(field);
  });

  app.get("/api/fields/:id/availability", async (req, res) => {
    const id = parseInt(req.params.id as string);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid field ID" });

    const bookings = await storage.getBookingsByField(id);
    // Return only essential timing data for availability check
    res.json(bookings.map(b => ({
      id: b.id,
      fieldId: b.fieldId,
      startTime: b.startTime,
      endTime: b.endTime,
      status: b.status
    })));
  });

  app.post(api.fields.create.path, isManager, async (req, res) => {
    try {
      const u = req.user as any;
      const fieldData = api.fields.create.input.parse(req.body);
      // If manager, force set managerId to them. Admin can set it manually.
      if (u.role === "manager") {
        fieldData.managerId = u.id;
      }
      const field = await storage.createField(fieldData);
      res.status(201).json(field);
    } catch (e) {
      if (e instanceof z.ZodError) {
        res.status(400).json(e.errors);
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.patch("/api/fields/:id", isManager, async (req, res) => {
    const id = parseInt(req.params.id as string);
    const u = req.user as any;
    if (isNaN(id)) return res.status(400).json({ message: "Invalid field ID" });
    try {
      const existingField = await storage.getField(id);
      if (!existingField || (existingField.managerId !== u.id && u.role !== "admin")) {
        return res.status(403).json({ message: "Unauthorized access to this field or field does not exist" });
      }

      const fieldData = api.fields.update.input.parse(req.body);
      const field = await storage.updateField(id, fieldData);
      if (!field) return res.status(404).json({ message: "Field not found" });
      res.json(field);
    } catch (e) {
      if (e instanceof z.ZodError) {
        res.status(400).json(e.errors);
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.delete("/api/fields/:id", isManager, async (req, res) => {
    const id = parseInt(req.params.id as string);
    const u = req.user as any;
    if (isNaN(id)) return res.status(400).json({ message: "Invalid field ID" });
    try {
      const existingField = await storage.getField(id);
      if (!existingField || (existingField.managerId !== u.id && u.role !== "admin")) {
        return res.status(403).json({ message: "Unauthorized access to this field" });
      }

      const success = await storage.deleteField(id);
      if (!success) return res.status(404).json({ message: "Field not found" });
      res.sendStatus(200);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  // Wallet Routes
  app.post("/api/wallet/topup", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const { amount } = req.body;
    const numAmount = Number(amount);
    if (!amount || isNaN(numAmount) || numAmount <= 0 || numAmount > 10000) {
      return res.status(400).json({ message: "Invalid amount. Must be between 0.01 and 10,000." });
    }
    // Guard: ensure the amount is at least 1 cent when converted
    const amountInCents = Math.round(numAmount * 100);
    if (amountInCents < 1) {
      return res.status(400).json({ message: "Amount is too small. Minimum top-up is $0.01." });
    }
    try {
      const user = await storage.updateWalletBalance(req.user!.id, (amountInCents / 100).toFixed(2), {
        type: "topup",
        description: `Wallet top-up via system`,
      });

      await storage.createNotification({
        userId: req.user!.id,
        title: "Wallet Topped Up",
        message: `$${(amountInCents / 100).toFixed(2)} has been added to your wallet.`,
        type: "payment",
      });

      res.json(stripPassword(user));
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  // Bookings Routes
  app.post(api.bookings.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    try {
      const parsedData = api.bookings.create.input.parse(req.body);

      const booking = await storage.createBooking({
        ...parsedData,
        userId: req.user!.id,
        startTime: parsedData.startTime,
        endTime: parsedData.endTime,
        status: "confirmed"
      });

      res.status(201).json(booking);
    } catch (e: any) {
      if (e.message.includes("Conflict")) {
        res.status(409).json({ message: "Time slot already booked" });
      } else if (e instanceof z.ZodError) {
        res.status(400).json(e.errors);
      } else {
        res.status(400).json({ message: e.message });
      }
    }
  });

  app.get(api.bookings.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    // Privacy Hardening: Regular users only see their own bookings.
    // Admins see everything.
    const user = await storage.getUser(req.user!.id);
    if (user?.role === "admin") {
      const bookings = await storage.getBookings();
      res.json(bookings);
    } else {
      const bookings = await storage.getBookingsByUser(req.user!.id);
      res.json(bookings);
    }
  });

  app.delete("/api/bookings/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const id = parseInt(req.params.id as string);
    if (isNaN(id) || id <= 0) return res.status(400).json({ message: "Invalid booking ID" });
    try {
      const booking = await storage.cancelBooking(id, req.user!.id);
      res.json(booking);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  // ═══════════════════════════════════════════════════
  //  Matchmaking Routes  🏆
  // ═══════════════════════════════════════════════════

  // GET all open matches (future, confirmed, public)
  app.get("/api/matches", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    try {
      const matches = await storage.getOpenMatches();
      res.json(matches);
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  // POST join a match – deducts player share & refunds host
  app.post("/api/matches/:id/join", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const id = parseInt(req.params.id as string);
    if (isNaN(id) || id <= 0) return res.status(400).json({ message: "Invalid match ID" });
    try {
      const booking = await storage.joinMatch(id, req.user!.id);
      res.json(booking);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  // POST leave a match – refunds player share & deducts from host
  app.post("/api/matches/:id/leave", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const id = parseInt(req.params.id as string);
    if (isNaN(id) || id <= 0) return res.status(400).json({ message: "Invalid match ID" });
    try {
      const booking = await storage.leaveMatch(id, req.user!.id);
      res.json(booking);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  // Transactions & Notifications API
  app.get("/api/transactions", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const txs = await storage.getTransactions(req.user!.id);
    res.json(txs);
  });

  app.get("/api/fields/:id/reviews", async (req, res) => {
    const id = parseInt(req.params.id as string);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid field ID" });
    const fieldReviews = await storage.getReviewsByField(id);
    res.json(fieldReviews);
  });

  app.post("/api/fields/:id/reviews", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const fieldId = parseInt(req.params.id as string);
    if (isNaN(fieldId)) return res.status(400).json({ message: "Invalid field ID" });

    try {
      const { rating, comment } = req.body;
      const reviewData = {
        userId: req.user!.id,
        fieldId,
        rating: Number(rating),
        comment: comment || "",
      };

      // Security Hardening: Only allow reviews from users who had a completed booking
      const userBookings = await storage.getBookingsByUser(req.user!.id);
      const hasUsedField = userBookings.some(b => b.fieldId === fieldId && b.status === "completed");

      if (!hasUsedField) {
        return res.status(403).json({ message: "You can only review fields you have actually used." });
      }

      // @ts-ignore - InsertReview mismatch due to omit
      const review = await storage.createReview(reviewData);
      res.status(201).json(review);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  app.get("/api/notifications", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const notifications = await storage.getNotifications(req.user!.id);
    res.json(notifications);
  });

  app.post("/api/notifications/:id/read", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const id = parseInt(req.params.id as string);
    if (isNaN(id)) return res.sendStatus(400);
    await storage.markNotificationRead(id, req.user!.id);
    res.sendStatus(200);
  });

  // ── Manager Endpoints ──
  app.get("/api/manager/stats", isManager, async (req, res) => {
    const u = req.user as any;
    const stats = await storage.getManagerStats(u.id);
    res.json(stats);
  });

  app.get("/api/manager/fields", isManager, async (req, res) => {
    const u = req.user as any;
    const managerFields = await storage.getFieldsByManager(u.id);
    res.json(managerFields);
  });

  app.get("/api/manager/fields/:id/staff", isManager, async (req, res) => {
    const u = req.user as any;
    const fieldId = Number(req.params.id as string);
    const field = await storage.getField(fieldId);
    if (!field || (field.managerId !== u.id && u.role !== "admin")) {
      return res.status(403).json({ message: "Unauthorized access to this field staff" });
    }
    const staff = await storage.getFieldStaff(fieldId);
    res.json(staff);
  });

  app.post("/api/manager/fields/:id/staff", isManager, async (req, res) => {
    const u = req.user as any;
    const fieldId = Number(req.params.id as string);
    const { staffId } = req.body;
    const field = await storage.getField(fieldId);
    if (!field || (field.managerId !== u.id && u.role !== "admin")) {
      return res.status(403).json({ message: "Unauthorized access to this field" });
    }
    try {
      const assignment = await storage.assignFieldStaff(fieldId, staffId);
      res.json(assignment);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  app.delete("/api/manager/fields/:id/staff/:staffId", isManager, async (req, res) => {
    const u = req.user as any;
    const fieldId = Number(req.params.id as string);
    const staffId = Number(req.params.staffId as string);
    const field = await storage.getField(fieldId);
    if (!field || (field.managerId !== u.id && u.role !== "admin")) {
      return res.status(403).json({ message: "Unauthorized access to this field" });
    }
    await storage.removeFieldStaff(fieldId, staffId);
    res.sendStatus(200);
  });

  // ── Staff Endpoints ──
  app.get("/api/staff/fields", isStaff, async (req, res) => {
    const u = req.user as any;
    const staffFields = await storage.getStaffFields(u.id);
    res.json(staffFields);
  });

  app.post("/api/staff/check-in/:bookingId", isStaff, async (req, res) => {
    const u = req.user as any;
    const bookingId = Number(req.params.bookingId as string);
    if (isNaN(bookingId)) return res.sendStatus(400);

    try {
      // Security Hardening: Verify staff assignment
      const booking = await storage.getBooking(bookingId);
      if (!booking) return res.status(404).json({ message: "Booking not found" });

      const staffFields = await storage.getStaffFields(u.id);
      const isAssigned = staffFields.some(f => f.id === booking.fieldId);

      if (!isAssigned && u.role !== "admin") {
        return res.status(403).json({ message: "You are not assigned to this field" });
      }

      const updatedBooking = await storage.checkInBooking(bookingId, u.id);
      res.json(updatedBooking);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  // Initial Seed
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const fields = await storage.getFields();
  if (fields.length === 0) {
    console.log("Seeding database...");

    // Create Admin
    const admin = await storage.getUserByUsername("admin");
    if (!admin) {
      await storage.createUser({
        username: "admin",
        password: "password123", // Storage will hash this automatically
        name: "System Admin",
        email: "admin@fieldify.com",
        role: "admin",
        phone: "1234567890",
        isEmailVerified: true,
      });
    }

    // Create Fields
    const seedFields = [
      {
        name: "Chelsea Community Turf",
        type: "5v5",
        pricePerHour: "45.00",
        location: "Kensington, London",
        description: "Premium synthetic turf with professional floodlights and changing rooms.",
        images: ["https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&auto=format&fit=crop&q=60"],
        features: { lights: true, parking: true, showers: true },
        isMaintenance: false,
      },
      {
        name: "Wembley Arena Grass",
        type: "11v11",
        pricePerHour: "120.00",
        location: "Wembley Stadium District",
        description: "High-grade hybrid grass pitch suitable for professional training and tournaments.",
        images: ["https://images.unsplash.com/photo-1431324155629-1a6eda1eedfa?w=800&auto=format&fit=crop&q=60"],
        features: { lights: true, catering: true, bleachers: true },
        isMaintenance: false,
      },
      {
        name: "Hyde Park 7-aside",
        type: "7v7",
        pricePerHour: "65.00",
        location: "Hyde Park, Central London",
        description: "Outdoor 7-aside pitch in the heart of London. Perfect for weekend matches.",
        images: ["https://images.unsplash.com/photo-1529900748604-07564a03e7a6?w=800&auto=format&fit=crop&q=60"],
        features: { lights: false, parking: false, cafe: true },
        isMaintenance: false,
      },
      {
        name: "Tower Bridge Pro Pitch",
        type: "5v5",
        pricePerHour: "55.00",
        location: "Southwark, London",
        description: "State-of-the-art 5-aside facility with iconic views of the bridge.",
        images: ["https://images.unsplash.com/photo-1551958219-acbc608c6373?w=800&auto=format&fit=crop&q=60"],
        features: { lights: true, parking: true, coaching: true },
        isMaintenance: false,
      }
    ];

    for (const field of seedFields) {
      await storage.createField(field);
    }
  }

  // Ensure Demo User exists
  const user = await storage.getUserByUsername("user");
  if (!user) {
    const newUser = await storage.createUser({
      username: "user",
      password: "password123",
      name: "John Doe",
      email: "john@example.com",
      role: "customer",
      phone: "07700900000",
      isEmailVerified: true,
    });
    // Give initial balance for testing
    await storage.updateWalletBalance(newUser.id, "500.00");
  }

  // Create Sample Promotions
  await db.insert(promotions).values([
    {
      code: "WELCOME10",
      discountType: "percentage",
      discountValue: "10.00",
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      isActive: true,
      usageLimit: 1, // Hardening verification: limit to 1 usage
    },
    {
      code: "SUPER5",
      discountType: "fixed",
      discountValue: "5.00",
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
      isActive: true,
      usageLimit: 5,
    }
  ]).onConflictDoNothing();

  console.log("Seeding complete!");
}
