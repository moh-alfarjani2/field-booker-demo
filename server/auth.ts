import express from "express";
import session from "express-session";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import pgConnectSimple from "connect-pg-simple";
import { pool } from "./db"; // reuse the existing PG pool
import { storage } from "./storage";

const PgSession = pgConnectSimple(session);

export function setupAuth(app: express.Express) {
  // ─── Sentinel: Security Headers ───────────────────────────────────────
  app.use(helmet({
    contentSecurityPolicy: false,        // allow Vite HMR & external images
    crossOriginEmbedderPolicy: false,
  }));

  // ─── Sentinel: Rate Limiting ───────────────────────────────────────────
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,           // 15 minutes
    max: 20,                             // 20 attempts per window
    message: { message: "Too many attempts. Please wait 15 minutes before trying again." },
    standardHeaders: true,
    legacyHeaders: false,
  });

  const walletLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,           // 1 hour
    max: 10,                             // 10 top-ups per hour
    message: { message: "Too many top-up attempts. Please wait an hour." },
  });

  const promoLimiter = rateLimit({
    windowMs: 5 * 60 * 1000,            // 5 minutes
    max: 15,                            // 15 validation attempts per window
    message: { message: "Too many promotion validation attempts. Please try again later." },
  });

  // Paths match shared/routes.ts exactly
  app.use("/api/login", authLimiter);
  app.use("/api/register", authLimiter);
  app.use("/api/wallet/topup", walletLimiter);
  app.use("/api/promotions/validate", promoLimiter);

  // ─── Sessions — PostgreSQL-backed (Persistent) ────────────────────────
  const sessionSettings: session.SessionOptions = {
    secret: process.env.SESSION_SECRET || "fieldify-secret-change-in-production",
    resave: false,
    saveUninitialized: false,
    // ✅ Replaced MemoryStore with connect-pg-simple for persistence
    // Sessions now survive server restarts and scale across instances
    store: new PgSession({
      pool,                             // reuse the app's existing pg pool
      tableName: "user_sessions",       // will be auto-created on first run
      createTableIfMissing: true,       // auto-migration — no manual SQL needed
      pruneSessionInterval: 60 * 60,    // prune expired sessions every hour (seconds)
    }),
    cookie: {
      secure: app.get("env") === "production",
      httpOnly: true,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days (was 24h — more usable)
    },
  };

  if (app.get("env") === "production") {
    app.set("trust proxy", 1);
  }

  app.use(session(sessionSettings));

  // ─── Authentication Bridge ──────────────────────────────────────────
  // Bridges the gap between session management and Passport-style route helpers
  app.use(async (req, _res, next) => {
    // 1. Implementation of req.isAuthenticated()
    req.isAuthenticated = function (this: any): this is any {
      return !!this.session?.userId;
    };

    // 2. Implementation of req.user
    if (req.session.userId) {
      try {
        const user = await storage.getUser(req.session.userId);
        if (user) {
          // Strip password for security within the request context
          const { password: _, ...safeUser } = user;
          req.user = safeUser as any;
        } else {
          // Handle cases where session exists but user was deleted
          req.session.destroy(() => { });
        }
      } catch (error) {
        console.error("Auth Middleware Error:", error);
      }
    }

    next();
  });
}

declare module "express-session" {
  interface SessionData {
    userId: number;
  }
}
