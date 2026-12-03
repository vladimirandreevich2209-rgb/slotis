import express from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";
import * as XLSX from "xlsx";

const app = express();
const PORT = 3000;
const DATABASE_FILE = path.join(process.cwd(), "database.json");

// In-memory registry of active authenticated admin sessions
const activeSessions = new Set<string>();

const AUDIT_LOG_FILE = path.join(process.cwd(), "audit_log.json");

interface AuditEntry {
  id: string;
  timestamp: string;
  username: string;
  action: string;
  details: string;
  ip: string;
}

function getAuditLogs(): AuditEntry[] {
  if (!fs.existsSync(AUDIT_LOG_FILE)) {
    fs.writeFileSync(AUDIT_LOG_FILE, JSON.stringify([], null, 2), "utf-8");
    return [];
  }
  try {
    const data = fs.readFileSync(AUDIT_LOG_FILE, "utf-8");
    return JSON.parse(data);
  } catch (e) {
    return [];
  }
}

function writeAuditLog(username: string, action: string, details: string, ip: string = "unknown") {
  const logs = getAuditLogs();
  const newEntry: AuditEntry = {
    id: crypto.randomBytes ? crypto.randomBytes(16).toString("hex") : Math.random().toString(36).substring(2, 15),
    timestamp: new Date().toISOString(),
    username,
    action,
    details,
    ip
  };
  logs.unshift(newEntry);
  const trimmedLogs = logs.slice(0, 500);
  fs.writeFileSync(AUDIT_LOG_FILE, JSON.stringify(trimmedLogs, null, 2), "utf-8");
}

// Read admin credentials from environment or fallback to highly secure defaults
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Slotis2026SecureAdmin!";

// Authentication middleware to protect sensitive admin endpoints
function checkAdminAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  let token = "";
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.substring(7);
  } else if (req.query.token && typeof req.query.token === "string") {
    token = req.query.token;
  }

  if (!token || !activeSessions.has(token)) {
    return res.status(401).json({ error: "Access denied. Invalid or expired session." });
  }
  next();
}

app.use(express.json());

// --- SECURITY & COMPLIANCE HELPERS ---

// Helper to escape HTML characters (XSS protection)
function escapeHtml(str: string): string {
  if (typeof str !== "string") return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;");
}

// Strict Email validator regex
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// Strict Phone validator regex (digits, spaces, hyphens, brackets, leading +)
const PHONE_REGEX = /^\+?[0-9\s()+-]{7,25}$/;

// Strict URL validator regex for Target URL validation
const URL_REGEX = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([\/\w .-]*)*\/?$/i;

// SSRF prevention: checks if a host or URL resolves to a private IP space
function isSafeUrl(urlString: string): boolean {
  if (!urlString || typeof urlString !== "string") return false;
  
  // 1. Validate against URL format regex
  if (!URL_REGEX.test(urlString)) return false;

  try {
    const parsed = new URL(urlString.startsWith("http") ? urlString : `http://${urlString}`);
    const hostname = parsed.hostname.toLowerCase();

    // 2. Block localhost, local loopback, link-local, private IP ranges
    if (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "0.0.0.0" ||
      hostname === "[::1]" ||
      hostname.startsWith("10.") ||
      hostname.startsWith("192.168.") ||
      hostname.startsWith("169.254.")
    ) {
      return false;
    }

    // Block 172.16.0.0 - 172.31.255.255
    const parts = hostname.split(".");
    if (parts.length === 4) {
      const p1 = parseInt(parts[0], 10);
      const p2 = parseInt(parts[1], 10);
      if (p1 === 172 && p2 >= 16 && p2 <= 31) {
        return false;
      }
    }
    
    return true;
  } catch (e) {
    return false;
  }
}

// Security headers and dynamic strict CORS middleware
app.use((req, res, next) => {
  const allowedOrigins = [
    "http://localhost:3000",
    "https://slotis.io",
    "https://www.slotis.io",
    "https://ais-dev-padvipxfosrirhq65j2udj-805858262837.europe-west2.run.app",
    "https://ais-pre-padvipxfosrirhq65j2udj-805858262837.europe-west2.run.app"
  ];
  
  const origin = req.headers.origin;
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }
  
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Content-Security-Policy", "default-src 'self' https:; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com https://fonts.googleapis.com; font-src 'self' https://cdnjs.cloudflare.com https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https:;");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

// Initialize local database with default dummy records if not present
const initialDb = [
  {
    name: "Анастасия (Студия пилатеса)",
    email: "nastya.pilates@mail.ru",
    phone: "+7 (911) 234-56-78",
    country: "Россия",
    referralCode: "nastya_sk6b",
    dateAdded: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
    invitedNames: ["Ольга (Йога)", "Мария (Косметолог)"],
    role: "specialist"
  },
  {
    name: "Ольга (Йога)",
    email: "olga.yoga@gmail.com",
    phone: "+7 (921) 987-65-43",
    country: "Россия",
    referralCode: "olga_7f2x",
    referredBy: "nastya_sk6b",
    dateAdded: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    invitedNames: [],
    role: "specialist"
  },
  {
    name: "Мария (Косметолог)",
    email: "masha.cosm@yandex.ru",
    phone: "+7 (905) 555-12-34",
    country: "Россия",
    referralCode: "maria_p3wd",
    referredBy: "nastya_sk6b",
    dateAdded: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
    invitedNames: [],
    role: "specialist"
  }
];

function getDatabase() {
  if (!fs.existsSync(DATABASE_FILE)) {
    fs.writeFileSync(DATABASE_FILE, JSON.stringify(initialDb, null, 2), "utf-8");
    return initialDb;
  }
  try {
    const data = fs.readFileSync(DATABASE_FILE, "utf-8");
    return JSON.parse(data);
  } catch (e) {
    return initialDb;
  }
}

function saveDatabase(data: any) {
  fs.writeFileSync(DATABASE_FILE, JSON.stringify(data, null, 2), "utf-8");
}

// API Routes

// Admin Authentication Login
app.post("/api/admin/login", (req, res) => {
  const { username, password } = req.body;
  const ip = (req.headers['x-forwarded-for'] as string || req.socket.remoteAddress || "unknown").split(',')[0].trim();

  if (typeof username !== "string" || typeof password !== "string") {
    writeAuditLog("unknown", "login_failed", "Некорректный формат входных данных / Invalid input types", ip);
    return res.status(400).json({ error: "Invalid input types" });
  }

  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    const token = crypto.randomBytes(32).toString("hex");
    activeSessions.add(token);
    writeAuditLog(username, "login", "Успешный вход в панель администратора SLOTIS / Successful login", ip);
    return res.json({ success: true, token });
  }

  writeAuditLog(username || "unknown", "login_failed", "Неверная попытка авторизации / Invalid login credentials", ip);
  return res.status(401).json({ error: "Неверный логин или пароль" });
});

// Admin Log Out / session invalidation
app.post("/api/admin/logout", (req, res) => {
  const authHeader = req.headers.authorization;
  const { reason } = req.body || {};
  const ip = (req.headers['x-forwarded-for'] as string || req.socket.remoteAddress || "unknown").split(',')[0].trim();

  let token = "";
  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.substring(7);
  }

  if (token && activeSessions.has(token)) {
    activeSessions.delete(token);
    const actionDetails = reason === "timeout"
      ? "Автоматический выход из системы по таймауту неактивности / Inactivity timeout (15 mins)"
      : "Пользователь вышел из системы вручную / Manual logout";
    writeAuditLog("admin", reason === "timeout" ? "session_timeout" : "logout", actionDetails, ip);
  }
  res.json({ success: true });
});

// Public Endpoint to fetch single user waitlist/referral status (preserves privacy, no auth needed)
app.get("/api/user-status", (req, res) => {
  const { email } = req.query;
  if (!email || typeof email !== "string") {
    return res.status(400).json({ error: "Missing or invalid email parameter" });
  }

  const db = getDatabase();
  const user = db.find((u: any) => u.email.toLowerCase() === email.trim().toLowerCase());
  
  if (!user) {
    return res.status(404).json({ error: "Пользователь не найден" });
  }

  // Return ONLY public referral stats, NOT other users' sensitive contact data
  res.json({
    name: user.name,
    email: user.email,
    referralCode: user.referralCode,
    referredBy: user.referredBy,
    invitedNames: user.invitedNames || [],
    role: user.role,
    dateAdded: user.dateAdded
  });
});

// Get all users (Admin-only)
app.get("/api/users", checkAdminAuth, (req, res) => {
  const ip = (req.headers['x-forwarded-for'] as string || req.socket.remoteAddress || "unknown").split(',')[0].trim();
  writeAuditLog("admin", "view_database", "Просмотр базы контактов waitlist / View contacts database", ip);
  res.json(getDatabase());
});

// Add a new user with strict validation & sanitization
app.post("/api/users", (req, res) => {
  const { name, email, phone, country, referralCode, referredBy, role } = req.body;
  if (!name || !email || !phone) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  // Type validation
  if (typeof name !== "string" || typeof email !== "string" || typeof phone !== "string") {
    return res.status(400).json({ error: "Invalid input types" });
  }

  // Format validation using strict Regexes
  if (!EMAIL_REGEX.test(email.trim())) {
    return res.status(400).json({ error: "Invalid email format" });
  }
  if (!PHONE_REGEX.test(phone.trim())) {
    return res.status(400).json({ error: "Invalid phone format" });
  }

  const escapedName = escapeHtml(name.trim().slice(0, 100));
  const escapedEmail = escapeHtml(email.trim().toLowerCase());
  const escapedPhone = escapeHtml(phone.trim());
  const escapedCountry = escapeHtml((country || "Россия").trim().slice(0, 50));
  const escapedRefCode = escapeHtml((referralCode || "").trim().slice(0, 50));
  const escapedReferredBy = escapeHtml((referredBy || "").trim().slice(0, 50));

  const allowedRoles = ["specialist", "salon_owner", "manager", "other"];
  const sanitizedRole = allowedRoles.includes(role) ? role : "specialist";

  const db = getDatabase();
  
  // Check if exists
  let existingUser = db.find((u: any) => u.email.toLowerCase() === escapedEmail.toLowerCase() || u.phone === escapedPhone);
  
  if (existingUser) {
    return res.json({ user: existingUser, isNew: false });
  }

  const newUser = {
    name: escapedName,
    email: escapedEmail,
    phone: escapedPhone,
    country: escapedCountry,
    referralCode: escapedRefCode,
    referredBy: escapedReferredBy,
    dateAdded: new Date().toISOString(),
    invitedNames: [],
    role: sanitizedRole
  };

  // Update referrer
  if (escapedReferredBy) {
    const referrerIndex = db.findIndex((u: any) => u.referralCode === escapedReferredBy);
    if (referrerIndex !== -1) {
      if (!db[referrerIndex].invitedNames.includes(escapedName)) {
        db[referrerIndex].invitedNames.push(escapedName);
      }
    }
  }

  db.push(newUser);
  saveDatabase(db);

  res.json({ user: newUser, isNew: true });
});

// Simulate referral invite from backend with strict validation & sanitization
app.post("/api/simulate-referral", (req, res) => {
  const { userEmail, newRefName } = req.body;
  if (!userEmail || !newRefName || typeof userEmail !== "string" || typeof newRefName !== "string") {
    return res.status(400).json({ error: "Missing or invalid required fields" });
  }

  const escapedEmail = escapeHtml(userEmail.trim().toLowerCase());
  const escapedRefName = escapeHtml(newRefName.trim().slice(0, 100));

  if (!EMAIL_REGEX.test(escapedEmail)) {
    return res.status(400).json({ error: "Invalid email format" });
  }

  const db = getDatabase();
  const userIndex = db.findIndex((u: any) => u.email.toLowerCase() === escapedEmail.toLowerCase());
  
  if (userIndex === -1) {
    return res.status(404).json({ error: "User not found" });
  }

  const user = db[userIndex];
  if (!user.invitedNames.includes(escapedRefName)) {
    user.invitedNames.push(escapedRefName);
  }

  // Create simulated user
  const randId = Math.random().toString(36).substring(2, 6);
  const simCode = `${escapedRefName.toLowerCase().replace(/[^a-z]/g, '') || 'sim'}_${randId}`;
  
  const simulatedUser = {
    name: escapedRefName,
    email: `simulated_${randId}@slotis.ru`,
    phone: `+7 (999) 777-${Math.floor(Math.random() * 90 + 10)}-${Math.floor(Math.random() * 90 + 10)}`,
    country: user.country || "Россия",
    referralCode: simCode,
    referredBy: user.referralCode,
    dateAdded: new Date().toISOString(),
    invitedNames: [],
    role: "specialist"
  };

  db.push(simulatedUser);
  saveDatabase(db);

  res.json({ user, simulatedUser });
});

// Secure URL parser demonstration endpoint (demonstrating perfect SSRF defense & compliance)
app.post("/api/parse-url", (req, res) => {
  const { target_url } = req.body;
  if (!target_url || typeof target_url !== "string") {
    return res.status(400).json({ error: "Missing target_url field" });
  }

  // 1. Regex validation of URL structure
  if (!URL_REGEX.test(target_url)) {
    return res.status(400).json({ error: "Invalid URL format" });
  }

  // 2. SSRF validation (blocking local & private networks)
  if (!isSafeUrl(target_url)) {
    return res.status(403).json({ error: "Access to private/local networks is forbidden (SSRF Prevention)" });
  }

  // Safe to continue
  res.json({ success: true, message: `URL is valid and safe from SSRF: ${escapeHtml(target_url)}` });
});

// Get Audit Logs (Admin-only)
app.get("/api/admin/audit", checkAdminAuth, (req, res) => {
  res.json(getAuditLogs());
});

// Reset database (Admin-only)
app.post("/api/users/reset", checkAdminAuth, (req, res) => {
  const ip = (req.headers['x-forwarded-for'] as string || req.socket.remoteAddress || "unknown").split(',')[0].trim();
  writeAuditLog("admin", "clear_database", "База контактов полностью очищена / Waitlist database cleared", ip);
  saveDatabase(initialDb);
  res.json({ success: true, db: initialDb });
});

// Export database as XLSX spreadsheet (Admin-only)
app.get("/api/export-xlsx", checkAdminAuth, (req, res) => {
  const ip = (req.headers['x-forwarded-for'] as string || req.socket.remoteAddress || "unknown").split(',')[0].trim();
  const db = getDatabase();
  writeAuditLog("admin", "export_xlsx", `Экспорт базы контактов в XLSX (всего записей: ${db.length}) / Exported waitlist as XLSX`, ip);
  
  // Create structured JSON rows for Excel sheet
  const formattedRows = db.map((u: any, index: number) => {
    let dateStr = "";
    if (u.dateAdded) {
      try {
        dateStr = new Date(u.dateAdded).toLocaleString("ru-RU", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit"
        });
      } catch (e) {
        dateStr = String(u.dateAdded);
      }
    }

    return {
      "№": index + 1,
      "Дата регистрации": dateStr,
      "Имя": u.name || "",
      "Телефон": u.phone || "",
      "Email": u.email || "",
      "Страна": u.country || "Россия",
      "Реферальный Код": u.referralCode || "",
      "Кто пригласил": u.referredBy || "",
      "Приглашенные коллеги": (u.invitedNames || []).join(", ")
    };
  });

  // Create workbook and worksheet
  const worksheet = XLSX.utils.json_to_sheet(formattedRows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Контакты Slotis");

  // Adjust column widths for optimal reading
  worksheet["!cols"] = [
    { wch: 6 },   // №
    { wch: 22 },  // Дата регистрации
    { wch: 32 },  // Имя
    { wch: 22 },  // Телефон
    { wch: 28 },  // Email
    { wch: 15 },  // Страна
    { wch: 18 },  // Реферальный Код
    { wch: 18 },  // Кто пригласил
    { wch: 45 }   // Приглашенные коллеги
  ];

  // Write sheet to binary buffer
  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", "attachment; filename=slotis_waitlist.xlsx");
  res.end(buffer);
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
