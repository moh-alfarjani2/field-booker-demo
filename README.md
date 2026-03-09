# 🏟️ Field Booker (Fieldify)

A full-stack **Sports Facility Booking Platform** built with **React 18**, **TypeScript**, **Node.js / Express 5**, **PostgreSQL** and **Drizzle ORM** — featuring a multi-role architecture (Admin · Manager · Staff · Customer), real-time availability, an integrated digital wallet, promo codes, open-match matchmaking, staff check-in, and a comprehensive admin control panel.

---

## 📸 Project Preview
![Field Booker Preview](main.png)

---

## 🚀 Project Overview

**Field Booker (Fieldify)** is a production-grade web application designed to streamline the end-to-end lifecycle of booking sports pitches — from discovering available venues, locking a time slot, applying discounts and paying via wallet, all the way through to physical check-in on match day.

The platform serves four distinct user roles simultaneously:

- **Customers** browse pitches, book slots, pay, track activity, and join open matches organised by other players.
- **Staff** members arrive at the pitch and mark bookings as checked-in through a dedicated mobile-friendly interface.
- **Managers** own one or more pitches, monitor their bookings, assign staff, and track on-field revenue.
- **Admins** have a god-mode control panel to manage every user, field, booking, promo code, and platform financial flow.

The application is engineered with a strong focus on **data integrity**, **security hardening**, and **financial correctness** — including escrow-style payment holding, atomic wallet transactions, and database-level unique constraints to prevent race conditions.

---

## 📅 Development Plan (As Implemented)

| Phase | Focus Area | Outcome |
|-------|-----------|---------|
| 1 | Schema design & DB setup | Normalised PostgreSQL schema with 9 tables, relations, and Zod-validated insert schemas |
| 2 | Authentication system | Session-based auth with Passport.js, password hashing via `scrypt`, protected routes with role guards |
| 3 | Field & booking core | Full CRUD for pitches, real-time slot availability engine, booking creation with price calculation |
| 4 | Wallet & payments | Digital wallet with top-up, payment, refund, payout transaction types; escrow balance per booking |
| 5 | Promotions engine | Promo codes with fixed/percentage discount, usage limits, per-user one-time enforcement |
| 6 | Matchmaking system | Open-match toggle, player capacity control, duplicate-join prevention via DB unique constraint |
| 7 | Staff check-in module | Role-verified check-in endpoint, idempotency guard, concurrency-safe atomic update |
| 8 | Admin & manager panels | Full dashboards with stats, user management, field management, promo CRUD, global bookings view |
| 9 | Notifications system | Per-user notification centre with read/unread state, typed categories (booking/match/payment/system) |
| 10 | Security hardening & audit | Rate limiting, Helmet headers, CSRF mitigations, Zod boundary validation, privilege escalation prevention |

---

## 🗂️ Project Structure

```
Field-Booker/
├── client/                        # React frontend (Vite)
│   └── src/
│       ├── App.tsx                # SPA router (wouter) with role-aware route guards
│       ├── main.tsx               # React entry point
│       ├── index.css              # Global styles + Tailwind directives
│       ├── pages/
│       │   ├── landing.tsx        # Public landing page with live stats
│       │   ├── auth-page.tsx      # Unified Sign In / Register page
│       │   ├── not-found.tsx      # 404 fallback
│       │   ├── dashboard/
│       │   │   ├── home.tsx       # Customer home — pitch discovery & search
│       │   │   ├── bookings.tsx   # Customer booking history & status tracker
│       │   │   ├── booking-modal.tsx # Full booking flow modal (time, promo, payment)
│       │   │   ├── matches.tsx    # Open match browser & one-click join
│       │   │   ├── activities.tsx # Activity feed with pagination
│       │   │   ├── profile.tsx    # Profile editor, wallet top-up, transaction history
│       │   │   └── staff-check-in.tsx # Staff check-in scanner interface
│       │   └── admin/
│       │       ├── dashboard.tsx  # Admin KPI overview & platform statistics
│       │       ├── bookings.tsx   # Global bookings management table
│       │       ├── fields.tsx     # Field CRUD — add, edit, assign staff & manager
│       │       ├── promotions.tsx # Promo code manager (create, toggle, monitor usage)
│       │       └── manager-dashboard.tsx # Manager's own pitch & revenue view
│       ├── components/
│       │   ├── layout-shell.tsx   # Sidebar navigation + header shell
│       │   ├── field-card.tsx     # Reusable pitch card component
│       │   ├── NotificationCenter.tsx # Bell dropdown with real-time notification list
│       │   ├── TransactionHistory.tsx # Paginated wallet transaction log
│       │   ├── PaginationControls.tsx # Reusable pagination component
│       │   ├── ErrorBoundary.tsx  # React error boundary for graceful error handling
│       │   └── ui/                # 48 shadcn/ui Radix-based components
│       ├── hooks/
│       │   ├── use-auth.ts        # Auth context: login, register, logout, current user
│       │   ├── use-bookings.ts    # Booking queries and mutations
│       │   ├── use-stats.ts       # Public / admin stats hooks
│       │   └── ...
│       └── lib/
│           ├── queryClient.ts     # TanStack Query client config
│           └── utils.ts           # cn() utility and shared helpers
├── server/
│   ├── index.ts                   # Express app bootstrap, Helmet, rate limiter, session
│   ├── routes.ts                  # All REST API endpoints (auth, fields, bookings, wallet, etc.)
│   ├── storage.ts                 # Data access layer — all DB queries via Drizzle ORM
│   ├── auth.ts                    # Passport.js local strategy, session serialisation
│   ├── crypto.ts                  # scrypt-based password hashing and verification
│   ├── db.ts                      # Neon PostgreSQL connection via drizzle-orm/neon-http
│   ├── static.ts                  # Static file serving for production build
│   └── vite.ts                    # Vite dev-server integration (development mode)
├── shared/
│   ├── schema.ts                  # Drizzle table definitions + Zod insert schemas + TS types
│   └── routes.ts                  # Shared route path constants (client + server)
├── script/
│   └── build.ts                   # Custom ESBuild + Vite production bundler script
├── drizzle.config.ts              # Drizzle Kit configuration
├── vite.config.ts                 # Vite config with path aliases and React plugin
├── tailwind.config.ts             # Tailwind CSS v3 theme configuration
├── tsconfig.json                  # TypeScript config (strict mode)
├── .env.example                   # Environment variable template
├── .gitignore                     # Ignores node_modules, dist, .env, .local
├── components.json                # shadcn/ui component registry config
└── README.md                      # (This file)
```

---

## 🛠️ Technologies & Tools

### Frontend
- **React 18** — Component-based UI with hooks
- **TypeScript** — End-to-end type safety (strict mode enabled)
- **Vite 7** — Ultra-fast dev server and production bundler
- **Tailwind CSS v3** — Utility-first styling with custom theme tokens
- **shadcn/ui + Radix UI** — 48 accessible, unstyled component primitives (Dialog, Select, Toast, Tabs, etc.)
- **Framer Motion** — Declarative animation library (hero section, page transitions)
- **TanStack Query v5** — Async data fetching, caching, background refetching, and mutation management
- **React Hook Form + Zod** — Performant form state management with schema validation
- **wouter** — Lightweight SPA client-side routing
- **Recharts** — Chart library used in admin dashboard statistics
- **date-fns** — Date formatting and manipulation
- **Lucide React** — Icon library

### Backend
- **Node.js + Express 5** — HTTP server and REST API
- **TypeScript (tsx)** — Server-side type safety and hot reload in development
- **Passport.js (Local Strategy)** — Session-based authentication
- **express-session + connect-pg-simple** — Persistent session storage in PostgreSQL
- **Helmet** — Sets security HTTP headers (CSP, HSTS, X-Frame-Options, etc.)
- **express-rate-limit** — Per-IP rate limiting on auth and sensitive endpoints
- **Drizzle ORM** — Type-safe SQL query builder with Drizzle Kit for schema migrations
- **Drizzle Zod** — Auto-generates Zod schemas from Drizzle table definitions
- **Zod** — Runtime schema validation on all API inputs

### Database
- **PostgreSQL (Neon Serverless)** — Cloud-hosted, serverless PostgreSQL with connection pooling
- **drizzle-orm/neon-http** — Optimised HTTP-based Neon driver

### Dev & Build
- **Drizzle Kit** — Schema push and migration tooling (`db:push`)
- **esbuild** — Server-side TypeScript bundling for production
- **cross-env** — Cross-platform environment variable injection

---

## 🔍 Features (Detailed)

### 🔐 Authentication & Role System
- **Unified Auth Page** with tab-based Sign In / Register form — no separate pages, smooth transition.
- **Session-based authentication** powered by Passport.js; sessions persist across browser refreshes via PostgreSQL session store.
- **scrypt password hashing** with salt — passwords are never stored in plain text.
- **Four user roles** enforced at both API and UI level:
  - `customer` — books pitches, joins matches, manages wallet
  - `staff` — checks in bookings on match day
  - `manager` — manages pitches and monitors revenue
  - `admin` — full platform control
- **Privilege escalation prevention**: registration endpoint strips `role` and `walletBalance` from the request body via Zod schema boundary — users cannot self-promote.

---

### 🏟️ Field Management (Admin)
- Admin can **add, edit, and delete pitches** with full metadata:
  - Name, type (5v5, 7v7, etc.), price per hour, location, GPS coordinates (lat/lng), description, multiple image URLs, feature flags (lighting, parking, etc.)
- **Maintenance mode toggle** — temporarily removes a pitch from customer search results without deleting it.
- **Assign Manager**: link a pitch to a specific manager account.
- **Assign Staff**: attach one or more staff users to a pitch for check-in authority.

---

### 📅 Booking System
- **Real-time availability engine**: the system calculates occupied slots for a given date and returns only available time windows.
- **Booking modal flow**: select date → pick time slot → apply promo code → choose payment method → confirm.
- **Price auto-calculation**: `pricePerHour × duration` computed server-side and stored with precision `NUMERIC(12,2)`.
- **Payment methods**: Wallet (instant deduction) or Cash (manual at venue).
- **Booking statuses**: `pending → confirmed → completed / cancelled`.
- **Payment statuses**: `pending → paid → refunded / failed`.
- **Escrow mechanism**: wallet payments are held in an `escrow_balance` field on the booking until completion, preventing premature release.
- **Cancellation & refund**: on cancellation, escrow funds are atomically returned to the customer's wallet and a `refund` transaction is recorded.

---

### 💰 Digital Wallet
- Every user carries a **wallet balance** stored as `NUMERIC(12, 2)` to avoid floating-point errors.
- **Top-up**: customers add funds to their wallet from the profile page.
- **Payment**: wallet balance deducted atomically on booking creation.
- **Refund**: automatic refund to wallet on booking cancellation.
- **Payout**: admin can release manager payouts.
- **Transaction history**: every wallet movement (topup / payment / refund / payout) is logged in `wallet_transactions` with description, amount, and timestamp — visible on the profile page with pagination.

---

### 🎟️ Promotions & Promo Codes
- Admin creates promo codes with:
  - **Discount type**: percentage `%` or fixed amount.
  - **Date range**: `validFrom` / `validUntil` — codes automatically become inactive outside the window.
  - **Usage limit**: maximum total redemptions, or unlimited.
  - **Active toggle**: manually enable/disable without deleting.
- **Per-user one-time enforcement**: the `promotion_usages` table has a `unique(userId, promoId)` constraint — the same user cannot redeem the same code twice a database level (not just application level).
- **Usage counter**: `usageCount` is atomically incremented on each redemption and checked against `usageLimit`.
- Applied promo is stored on the booking for full audit trail.

---

### ⚽ Open Match Matchmaking
- When creating a booking, the customer can toggle **"Open to Join"** to invite other players.
- Sets `maxPlayers` capacity (2–50) on the booking.
- Other customers browse the **Matches page** and join with one click.
- `joinedPlayersCount` is incremented on each join.
- **Duplicate-join prevention**: `match_joins` table has `unique(bookingId, userId)` — a player cannot join the same match twice, enforced at the database level.
- Match is automatically removed from the public list when full (`joinedPlayersCount >= maxPlayers`).

---

### ✅ Staff Check-in System
- A dedicated **Staff Check-in page** lists upcoming bookings for the staff member's assigned pitches.
- Staff clicks "Check In" to mark a booking as physically present on the field.
- Server-side authorization verifies:
  1. The requesting user has `staff` or `manager` role.
  2. The staff member is actually assigned to the field of that booking (multi-tenant isolation).
- **Idempotency guard**: once checked in, a booking cannot be checked in again — prevents double check-ins even under concurrent requests.
- Stores `checkedInAt` timestamp and `checkedInBy` user ID for a full audit trail.

---

### 🔔 Notification System
- In-app **notification centre** accessible from the header bell icon.
- Notifications are categorised: `booking`, `match`, `payment`, `system`.
- Each notification has `isRead` state — unread count badge shown on the bell icon.
- Mark individual or all notifications as read.
- Notifications are fetched via polling and displayed in a dropdown panel.

---

### 👤 User Profile & Account Management
- View and edit personal info: name, email, phone.
- **Wallet balance** displayed prominently with a top-up button.
- Full **transaction history** with pagination and type indicators.
- **Activity feed** (Activities page) shows a chronological log of all actions.

---

### 🛡️ Admin Control Panel
- **Admin Dashboard**: platform-wide KPIs — total users, total fields, total bookings, revenue statistics with charts.
- **Global Bookings**: searchable and filterable table of all bookings across all pitches and users.
- **User Management**: view all users, roles, wallet balances, and account details.
- **Field Management**: full CRUD for pitches with staff and manager assignment.
- **Promotions Manager**: create, edit, activate/deactivate promo codes, monitor usage counts.

---

### 📊 Manager Dashboard
- Managers see only their own pitches and related bookings.
- Revenue overview and booking status breakdown for owned venues.
- Staff assignment visibility.

---

### 🔒 Security Highlights
- **Helmet.js**: sets 11 security response headers including `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options`, `X-Content-Type-Options`.
- **Rate Limiting**: `express-rate-limit` caps requests per IP on authentication and sensitive mutation endpoints.
- **Input validation boundary**: every API route validates the request body against Zod schemas before touching the database — malformed or oversized payloads are rejected with a structured error response.
- **Role-based access control**: every protected route checks `req.user.role` on the server — frontend role checks are UI convenience only.
- **No raw SQL**: all database access goes through Drizzle ORM's type-safe query builder, eliminating SQL injection by construction.
- **Session integrity**: sessions stored in PostgreSQL with `connect-pg-simple`, not in-memory, surviving server restarts.
- **Financial precision**: all monetary values use `NUMERIC(12,2)` at the database layer and string representation in JavaScript to avoid floating-point drift.

---

## ✅ How To Run (Local)

### Prerequisites
- **Node.js** v18 or later
- A **PostgreSQL** database (e.g., [Neon](https://neon.tech) free tier)

### Steps

1. **Clone the repository:**
   ```bash
   git clone https://github.com/moh-alfarjani/field-booker.git
   cd field-booker
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env and set your DATABASE_URL
   ```

4. **Push the database schema:**
   ```bash
   npm run db:push
   ```

5. **Start the development server:**
   ```bash
   npm run dev
   ```

6. Open [http://localhost:5000](http://localhost:5000) in your browser.

---

## 🏗️ Build for Production

```bash
npm run build   # Bundles client (Vite) + server (esbuild) into /dist
npm start       # Runs the production bundle
```

---

## 📖 Usage Quick Guide

| Role | First Steps |
|------|------------|
| **Customer** | Register → Browse pitches on the Home page → Click "Book Now" → Select time, add promo code, choose payment → Confirm |
| **Customer** | Go to Matches page → Browse open matches → Click "Join Match" on any available game |
| **Staff** | Log in → Go to Check-in page → Find the booking → Click "Check In" |
| **Manager** | Log in → Manager Dashboard shows your pitches and their booking activity |
| **Admin** | Log in → Admin Dashboard → Manage fields, users, bookings, and promotions from the sidebar |

---

## 🗄️ Database Schema (Overview)

| Table | Purpose |
|-------|---------|
| `users` | All accounts with role, wallet balance, and session data |
| `fields` | Football pitches with location, price, features, and maintenance flag |
| `bookings` | Each reservation with time, status, payment, escrow, and check-in data |
| `field_staff` | Many-to-many: staff users assigned to specific fields |
| `promotions` | Promo codes with discount rules, validity, and usage caps |
| `promotion_usages` | Tracks per-user promo redemption (unique constraint prevents re-use) |
| `match_joins` | Tracks players who joined open matches (unique constraint prevents duplicates) |
| `reviews` | Star ratings and comments per pitch per user |
| `wallet_transactions` | Immutable ledger of all wallet movements |
| `notifications` | Per-user notifications with read state and type category |

---

## 🌐 Find & Follow Me
- GitHub Repo: [github.com/moh-alfarjani/field-booker](https://github.com/moh-alfarjani/field-booker)
- GitHub Profile: [github.com/moh-alfarjani](https://github.com/moh-alfarjani)
- Facebook Page: [facebook.com/mohalfarjani](https://facebook.com/mohalfarjani)
- LinkedIn: [linkedin.com/in/moh-alfarjani](https://www.linkedin.com/in/moh-alfarjani/)

---

💬 **Final Words**

Field Booker represents a complete dive into full-stack application architecture — from designing a normalised relational schema, through building a secure REST API with role-based access control, to crafting a polished multi-page React frontend. Every layer was built with production concerns in mind: financial correctness, security hardening, and data integrity.

I'm always open to feedback, collaboration, and improving this further. Feel free to reach out!

---

*Mohammad Alfarjani*
Full-Stack Developer | React · Node.js · TypeScript · PostgreSQL

---

## 🔖 Tags / Keywords
#FieldBooker #Fieldify #SportsBooking #PitchBooking #FootballBooking #FacilityBooking #BookingSystem #SportsManagement #FieldManagement
#FullStack #FullStackDevelopment #FullStackApp #WebApplication #ReactApp #NodeJS #ExpressJS #TypeScript #TSX
#React18 #ReactHooks #TanStackQuery #ReactQuery #ZustandAlternative #ReactHookForm #Zod #ZodValidation
#DrizzleORM #DrizzleKit #PostgreSQL #NeonDatabase #ServerlessDatabase #RelationalDatabase #DatabaseDesign #SchemaDesign
#TailwindCSS #TailwindCSS3 #ShadcnUI #RadixUI #HeadlessUI #ComponentLibrary #DesignSystem
#FramerMotion #Animations #MicroInteractions #ModernUI #PremiumUI #DarkMode #ResponsiveDesign
#Authentication #SessionAuth #PassportJS #PasswordHashing #Scrypt #RoleBasedAccess #RBAC #MultiTenant
#DigitalWallet #WalletSystem #EscrowPayment #FinancialSystem #PaymentProcessing #TransactionLedger
#PromoCode #DiscountSystem #CouponSystem #PromotionsEngine
#Matchmaking #OpenMatch #PlayerMatching #SportsSocial #PublicBooking
#StaffCheckIn #CheckInSystem #AttendanceTracking #FieldStaff
#NotificationSystem #InAppNotifications #RealTimeUpdates
#Helmet #RateLimiting #SecurityHardening #SecureAPI #InputValidation #SQLInjectionPrevention
#RESTapi #APIDesign #BackendDevelopment #FrontendDevelopment #Vite #ESBuild
#OpenSource #PortfolioProject #StudentProject #SideProject
