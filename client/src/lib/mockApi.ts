import { User, Field, Booking, Notification, WalletTransaction, Promotion } from "@shared/schema";

// --- Seed Data ---
const mockUsers: User[] = [
  { id: 1, username: "customer", password: "admin", role: "customer", name: "Guest Customer", email: "customer@demo.com", isEmailVerified: true, phone: "123456789", walletBalance: "500.00", createdAt: new Date() },
  { id: 2, username: "admin", password: "admin", role: "admin", name: "Admin User", email: "admin@demo.com", isEmailVerified: true, phone: "987654321", walletBalance: "1000.00", createdAt: new Date() },
  { id: 3, username: "manager", password: "admin", role: "manager", name: "Manager User", email: "manager@demo.com", isEmailVerified: true, phone: "456123789", walletBalance: "1200.00", createdAt: new Date() },
  { id: 4, username: "staff", password: "admin", role: "staff", name: "Staff User", email: "staff@demo.com", isEmailVerified: true, phone: "321654987", walletBalance: "0.00", createdAt: new Date() },
];

const mockFields: Field[] = [
  { id: 1, name: "Elite Emerald Arena", type: "5v5", pricePerHour: "150.00", location: "Downtown Heights", latitude: "51.5074", longitude: "-0.1278", description: "The crown jewel of urban football. Professional grade turf with panoramic city views.", images: ["https://images.unsplash.com/photo-1529900948633-503419bb6a0e?auto=format&fit=crop&q=80&w=2670"], features: { lighting: true, parking: true, showers: true }, isMaintenance: false, managerId: 3 },
  { id: 2, name: "Golden Goal Padel", type: "5v5", pricePerHour: "80.00", location: "West End", latitude: "51.5152", longitude: "-0.1419", description: "Premium Padel courts with state-of-the-art glass and lighting.", images: ["https://images.unsplash.com/photo-1626244101230-0105432043e0?auto=format&fit=crop&q=80&w=2670"], features: { lighting: true, parking: false, showers: true }, isMaintenance: false, managerId: 3 },
  { id: 3, name: "Skyline Basketball Hub", type: "5v5", pricePerHour: "100.00", location: "Rooftop District", latitude: "51.5323", longitude: "-0.1058", description: "Play above the clouds. Indoor/Outdoor convertible court.", images: ["https://images.unsplash.com/photo-1544919982-b61976f0ba43?auto=format&fit=crop&q=80&w=2670"], features: { lighting: true, parking: true, showers: false }, isMaintenance: false, managerId: 3 },
  { id: 4, name: "Royal Grass Stadium", type: "11v11", pricePerHour: "350.00", location: "South Park", latitude: "51.4816", longitude: "-0.1910", description: "Full-sized FIFA approved grass pitch. Perfect for corporate events.", images: ["https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&q=80&w=2670"], features: { lighting: true, parking: true, showers: true }, isMaintenance: false, managerId: 3 },
  { id: 5, name: "Emerald 7v7 Zone", type: "7v7", pricePerHour: "180.00", location: "East Side", latitude: "51.5229", longitude: "-0.0401", description: "Tactical 7v7 layout with high-rebound cushioning.", images: ["https://images.unsplash.com/photo-1518153832743-3467c653457a?auto=format&fit=crop&q=80&w=2670"], features: { lighting: true, parking: true, showers: true }, isMaintenance: false, managerId: 3 },
  { id: 6, name: "Diamond Turf Club", type: "5v5", pricePerHour: "200.00", location: "Central Plaza", latitude: "51.5123", longitude: "-0.1234", description: "Ultra-premium 5v5 experience with VIP lounge access.", images: ["https://images.unsplash.com/photo-1511414151450-4889c381c03e?auto=format&fit=crop&q=80&w=2670"], features: { lighting: true, parking: true, showers: true }, isMaintenance: false, managerId: 3 },
  { id: 7, name: "Forest Side Pitch", type: "5v5", pricePerHour: "120.00", location: "Green Valley", latitude: "51.5678", longitude: "-0.0987", description: "Serene environment surrounded by nature. Best for morning matches.", images: ["https://images.unsplash.com/photo-1624880351068-9640ab2160a7?auto=format&fit=crop&q=80&w=2670"], features: { lighting: false, parking: true, showers: false }, isMaintenance: false, managerId: 3 },
  { id: 8, name: "Ocean View Sports", type: "7v7", pricePerHour: "220.00", location: "Coast Road", latitude: "50.8225", longitude: "-0.1372", description: "Stunning views of the harbor while you play.", images: ["https://images.unsplash.com/photo-1571167426131-fb218206d4e4?auto=format&fit=crop&q=80&w=2670"], features: { lighting: true, parking: true, showers: true }, isMaintenance: false, managerId: 3 },
  { id: 9, name: "Industrial Cage", type: "5v5", pricePerHour: "90.00", location: "Docklands", latitude: "51.5048", longitude: "0.0235", description: "Gritty, fast-paced street football atmosphere.", images: ["https://images.unsplash.com/photo-1551958219-acbc608c6d77?auto=format&fit=crop&q=80&w=2670"], features: { lighting: true, parking: false, showers: false }, isMaintenance: false, managerId: 3 },
  { id: 10, name: "Future Arena", type: "5v5", pricePerHour: "250.00", location: "Tech Park", latitude: "51.5252", longitude: "-0.0847", description: "LED-embedded pitch lines and motion tracking cameras.", images: ["https://images.unsplash.com/photo-1540324155974-7523202daa3f?auto=format&fit=crop&q=80&w=2670"], features: { lighting: true, parking: true, showers: true }, isMaintenance: false, managerId: 3 },
  { id: 11, name: "Legacy Field", type: "11v11", pricePerHour: "300.00", location: "Heritage Hill", latitude: "51.4567", longitude: "-0.2345", description: "Historic ground with modern hybrid grass surface.", images: ["https://images.unsplash.com/photo-1556056504-5c7696c4c28d?auto=format&fit=crop&q=80&w=2670"], features: { lighting: true, parking: true, showers: true }, isMaintenance: false, managerId: 3 },
  { id: 12, name: "Mini Pro Turf", type: "5v5", pricePerHour: "110.00", location: "Suburban Hub", latitude: "51.6123", longitude: "-0.1234", description: "Perfect for kids coaching and fast small-sided games.", images: ["https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=2670"], features: { lighting: true, parking: true, showers: false }, isMaintenance: false, managerId: 3 },
];

const mockPromotions: Promotion[] = [
  { id: 1, code: "WELCOME", discountType: "percentage", discountValue: "20.00", validFrom: new Date(Date.now() - 86400000), validUntil: new Date(Date.now() + 86400000 * 30), isActive: true, usageLimit: 100, usageCount: 0 },
  { id: 2, code: "DEMO50", discountType: "fixed", discountValue: "50.00", validFrom: new Date(Date.now() - 86400000), validUntil: new Date(Date.now() + 86400000 * 30), isActive: true, usageLimit: 1000, usageCount: 0 },
];

// --- Helper Functions ---
function getDb() {
  try {
    const stored = localStorage.getItem('demo_db');
    if (stored) return JSON.parse(stored);
  } catch (e) {
    console.error("[Mock API] LocalStorage Parse Error:", e);
  }
  return null;
}

function saveDb(data: any) {
  try {
    const json = JSON.stringify(data, (key, value) =>
      typeof value === 'bigint' ? value.toString() : value
    );
    localStorage.setItem('demo_db', json);
  } catch (e) {
    console.error("[Mock API] LocalStorage Save Error:", e);
  }
}

// --- Initialization & Migration ---
function initializeDb() {
  const staticSeed = {
    users: mockUsers,
    fields: mockFields,
    bookings: [],
    transactions: [],
    notifications: [],
    promotions: mockPromotions,
    currentUser: null,
    dbVersion: 2 // Upgraded version
  };

  const currentDb = getDb();

  if (!currentDb) {
    saveDb(staticSeed);
    console.log("[Mock API] DB Initialized.");
    return;
  }

  // MIGRATION: Ensure all required collections exist and are arrays
  let needsSave = false;
  const collections: (keyof typeof staticSeed)[] = ['users', 'fields', 'bookings', 'transactions', 'notifications', 'promotions'];

  collections.forEach(key => {
    if (!currentDb[key] || !Array.isArray(currentDb[key])) {
      currentDb[key] = (staticSeed[key] || []) as any;
      needsSave = true;
      console.warn(`[Mock API] Collection ${key} was missing or invalid. Resetting to default.`);
    }
  });

  // Self-Healing: Ensure each record has an ID and required fields to prevent map/filter crashes
  currentDb.users = currentDb.users.filter((u: any) => u && typeof u === 'object' && u.id && u.username);
  currentDb.fields = currentDb.fields.filter((f: any) => f && typeof f === 'object' && f.id && f.name);
  currentDb.bookings = currentDb.bookings.filter((b: any) => b && typeof b === 'object' && b.id && b.fieldId);

  // Special Case: Ensure static users (admin, manager, staff) are up-to-date with correct passwords
  mockUsers.forEach(staticUser => {
    const existing = currentDb.users.find((u: any) => u.username === staticUser.username);
    if (!existing) {
      currentDb.users.push(staticUser);
      needsSave = true;
    } else if (existing.password !== staticUser.password) {
      // Force update password for demo ease if they mismatched
      existing.password = staticUser.password;
      needsSave = true;
    }
  });

  // Special Case: Sync fields to ensure new demo fields appear
  mockFields.forEach(staticField => {
    if (!currentDb.fields.find((f: any) => f.id === staticField.id)) {
      currentDb.fields.push(staticField);
      needsSave = true;
    }
  });

  if (needsSave) {
    saveDb(currentDb);
    console.log("[Mock API] DB Migrated & Synced.");
  }
}

initializeDb();

function getCollection<T>(name: string): T[] {
  try {
    const db = getDb();
    if (!db || !db[name]) return [];
    return Array.isArray(db[name]) ? db[name] : [];
  } catch (e) {
    return [];
  }
}

function updateCollection(name: string, data: any[]) {
  const db = getDb();
  if (!db) return;
  db[name] = data;
  saveDb(db);
}

function getCurrentUser(): User | null {
  try {
    const db = getDb();
    return db ? (db.currentUser || null) : null;
  } catch (e) {
    return null;
  }
}

function setCurrentUser(user: User | null) {
  const db = getDb();
  if (!db) return;
  db.currentUser = user;
  saveDb(db);
}

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function createResponse(body: any, status = 200) {
  const json = JSON.stringify(body, (key, value) =>
    typeof value === 'bigint' ? value.toString() : value
  );
  return new Response(json, {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

export function setupMockApi() {
  const originalFetch = window.fetch;

  window.fetch = async (...args) => {
    const [resource, config] = args;
    let url: string = "";

    try {
      if (typeof resource === 'string') {
        url = resource;
      } else if (resource instanceof URL) {
        url = resource.href;
      } else if (resource && (resource as Request).url) {
        url = (resource as Request).url;
      }

      if (!url) return originalFetch(...args);

      // Extract Path safely
      const urlObj = new URL(url, window.location.origin);
      const urlPath = urlObj.pathname;

      if (!urlPath.startsWith('/api/')) {
        return originalFetch(...args);
      }

      const method = config?.method?.toUpperCase() || 'GET';
      let body: any = undefined;
      if (config?.body && typeof config.body === 'string') {
        try {
          body = JSON.parse(config.body);
        } catch (e) {
          console.warn("[Mock API] Body parse failed, ignoring.");
        }
      }

      await delay(150);
      console.log(`[Mock API] ${method} ${urlPath}`, body);

      const user = getCurrentUser();

      // 1. Auth
      if (urlPath === '/api/user') {
        if (!user) return createResponse({ message: "Not authenticated" }, 401);
        return createResponse(user);
      }

      if (urlPath === '/api/login' && method === 'POST') {
        if (!body?.username) return createResponse({ message: "Username required" }, 400);
        const u = getCollection<User>('users').find(x => x.username === body.username);
        if (u) {
          setCurrentUser(u);
          return createResponse(u);
        }
        return createResponse({ message: "Invalid credentials" }, 401);
      }

      if (urlPath === '/api/register' && method === 'POST') {
        if (!body?.username) return createResponse({ message: "Username required" }, 400);
        const users = getCollection<User>('users');
        if (users.find(x => x.username === body.username)) return createResponse({ message: "Exists" }, 400);
        const newUser: User = {
          id: users.length + 1,
          username: body.username,
          password: body.password || "admin", // Using provided password or 'admin' as fallback
          name: body.username,
          email: body.email || `${body.username}@demo.com`,
          role: "customer",
          isEmailVerified: true,
          phone: null,
          walletBalance: "500.00",
          createdAt: new Date()
        };
        users.push(newUser);
        updateCollection('users', users);
        setCurrentUser(newUser);
        return createResponse(newUser);
      }

      if (urlPath === '/api/logout' && method === 'POST') {
        setCurrentUser(null);
        return createResponse({ success: true });
      }

      // 2. Fields
      if (urlPath === '/api/fields' && method === 'GET') {
        return createResponse(getCollection('fields'));
      }

      if (urlPath === '/api/fields' && method === 'POST') {
        if (body?.images?.length > 0) return createResponse({ message: "Images disabled in demo" }, 400);
        const flds = getCollection<Field>('fields');
        const nextId = flds.length > 0 ? Math.max(...flds.map(f => f.id)) + 1 : 1;
        const newField: Field = { ...body, id: nextId, managerId: user?.id || 3 };
        flds.push(newField);
        updateCollection('fields', flds);
        return createResponse(newField);
      }

      const fieldMatch = urlPath.match(/^\/api\/fields\/(\d+)$/);
      if (fieldMatch) {
        const id = parseInt(fieldMatch[1]);
        if (method === 'GET') {
          const f = getCollection<Field>('fields').find(x => x.id === id);
          return f ? createResponse(f) : createResponse({ message: "Not found" }, 404);
        }
        if (method === 'PATCH') {
          if (body?.images?.length > 0) return createResponse({ message: "Images disabled in demo" }, 400);
          const flds = getCollection<Field>('fields');
          const idx = flds.findIndex(x => x.id === id);
          if (idx !== -1) {
            flds[idx] = { ...flds[idx], ...body };
            updateCollection('fields', flds);
            return createResponse(flds[idx]);
          }
        }
        if (method === 'DELETE') {
          updateCollection('fields', getCollection<Field>('fields').filter(x => x.id !== id));
          return createResponse({ success: true });
        }
      }

      const availMatch = urlPath.match(/^\/api\/fields\/(\d+)\/availability/);
      if (availMatch && method === 'GET') {
        const fieldId = parseInt(availMatch[1]);
        const bks = getCollection<Booking>('bookings').filter(b => b.fieldId === fieldId && b.status !== 'cancelled');
        // Return existing bookings as availability slots
        return createResponse(bks);
      }

      // 3. Stats
      if (urlPath === '/api/stats/public') {
        return createResponse({
          fieldCount: getCollection('fields').length,
          userCount: getCollection('users').length * 25,
          activeMatches: getCollection('bookings').length
        });
      }
      if (urlPath === '/api/admin/stats') {
        try {
          const bookings = getCollection<Booking>('bookings') || [];
          const fields = getCollection<Field>('fields') || [];
          const users = getCollection<User>('users') || [];

          // Mock chart data (last 7 days)
          const chartData = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(day => ({
            name: day,
            bookings: Math.floor(Math.random() * 10) + 2
          }));

          // Mock recent activity
          const recentActivity = bookings.slice(-5).reverse().map(b => {
            const u = users.find(x => x.id === b.userId);
            const f = fields.find(x => x.id === b.fieldId);
            return {
              userName: u?.name || "Guest",
              userInitials: (u?.name || "G").substring(0, 2).toUpperCase(),
              fieldName: f?.name || "Field",
              amount: Math.round(Number(b?.totalPrice || 0)).toString(),
              time: (b?.createdAt || new Date()).toISOString()
            };
          });

          return createResponse({
            totalUsers: users.length,
            totalFields: fields.length,
            totalBookings: bookings.length,
            totalRevenue: bookings.reduce((sum, b) => sum + Number(b?.totalPrice || 0), 0).toFixed(2),
            activeFields: fields.filter(f => f && !f.isMaintenance).length,
            chartData,
            recentActivity
          });
        } catch (e) {
          console.error("[Mock API] Admin stats failed:", e);
          return createResponse({ totalUsers: 0, totalFields: 0, totalBookings: 0, totalRevenue: "0.00", activeFields: 0, chartData: [], recentActivity: [] });
        }
      }

      if (urlPath === '/api/manager/stats') {
        try {
          const bookings = getCollection<Booking>('bookings') || [];
          const fields = getCollection<Field>('fields').filter(f => f && f.managerId === user?.id) || [];
          const fieldIds = fields.map(f => f.id);
          const myBookings = bookings.filter(b => b && fieldIds.includes(b.fieldId));

          return createResponse({
            totalBookings: myBookings.length,
            totalRevenue: myBookings.reduce((sum, b) => sum + Number(b?.totalPrice || 0), 0).toFixed(2),
            fieldCount: fields.length
          });
        } catch (e) {
          console.error("[Mock API] Manager stats failed:", e);
          return createResponse({ totalBookings: 0, totalRevenue: "0.00", fieldCount: 0 });
        }
      }

      // 4. Wallet
      if (urlPath === '/api/wallet/transactions') return createResponse({ data: getCollection<WalletTransaction>('transactions').filter(t => t.userId === user?.id), total: 0 });
      if (urlPath === '/api/wallet/topup' && method === 'POST') {
        if (!user) return createResponse({}, 401);
        const users = getCollection<User>('users');
        const idx = users.findIndex(u => u.id === user.id);
        const amount = parseFloat(body?.amount || "0");
        users[idx].walletBalance = (parseFloat(users[idx].walletBalance || "0") + amount).toFixed(2);
        const trans = getCollection<WalletTransaction>('transactions');
        trans.push({ id: trans.length + 1, userId: user.id, amount: amount.toFixed(2), type: "topup", description: "Demo", createdAt: new Date() });
        updateCollection('users', users);
        updateCollection('transactions', trans);
        setCurrentUser(users[idx]);
        return createResponse({ success: true, balance: users[idx].walletBalance });
      }

      // 5. Bookings
      if (urlPath === '/api/bookings' && method === 'GET') {
        const all = getCollection<Booking>('bookings');
        const flds = getCollection<Field>('fields');
        if (!user) return createResponse([]);

        // JOIN Logic for Demo: add field object to every booking
        const joined = all.map(b => ({
          ...b,
          field: flds.find(f => f.id === b.fieldId)
        }));

        if (user.role === 'customer') return createResponse(joined.filter(b => b.userId === user.id));
        return createResponse(joined);
      }
      if (urlPath === '/api/bookings' && method === 'POST') {
        if (!user) return createResponse({}, 401);
        const bks = getCollection<Booking>('bookings');
        const f = getCollection<Field>('fields').find(x => x.id === (body?.fieldId || 1));
        const newB: Booking = {
          id: bks.length + 1,
          userId: user.id,
          fieldId: body?.fieldId || 1,
          startTime: new Date(body?.startTime || Date.now()),
          endTime: new Date(body?.endTime || Date.now() + 3600000),
          status: "confirmed",
          totalPrice: f?.pricePerHour || "100.00",
          paymentStatus: "paid",
          isOpenToJoin: !!body?.isOpenToJoin,
          maxPlayers: body?.maxPlayers || 10,
          joinedPlayersCount: 1,
          promoId: null,
          escrowBalance: "0.00",
          isCheckedIn: false,
          checkedInAt: null,
          checkedInBy: null,
          paymentMethod: body?.paymentMethod || "wallet",
          createdAt: new Date()
        };
        bks.push(newB);
        updateCollection('bookings', bks);

        if (body.paymentMethod === 'wallet') {
          const users = getCollection<User>('users');
          const uIdx = users.findIndex(u => u.id === user.id);
          if (uIdx !== -1) {
            users[uIdx].walletBalance = (parseFloat(users[uIdx].walletBalance || "0") - parseFloat(newB.totalPrice)).toFixed(2);
            updateCollection('users', users);
            setCurrentUser(users[uIdx]);
          }
        }

        return createResponse(newB);
      }

      // 6. Notifications
      if (urlPath === '/api/notifications' && method === 'GET') {
        if (!user) return createResponse([]);
        return createResponse(getCollection<Notification>('notifications').filter(n => n.userId === user.id));
      }

      // Fallback
      if (method === 'GET') return createResponse([]);
      return createResponse({ success: true });

    } catch (e) {
      console.error("[Mock API] Catastrophic Error:", e);
      return originalFetch(...args);
    }
  };
}
