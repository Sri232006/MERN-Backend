const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const compression = require("compression");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");
const path = require("path");

const { errorHandler, notFound } = require("./middleware/errorHandler");

// ── Route imports ──────────────────────────────────────────────────────────
const authRoutes         = require("./routes/authRoutes");
const departmentRoutes   = require("./routes/departmentRoutes");
const studentRoutes      = require("./routes/studentRoutes");
const facultyRoutes      = require("./routes/facultyRoutes");
const subjectRoutes      = require("./routes/subjectRoutes");
const attendanceRoutes   = require("./routes/attendanceRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const reportRoutes       = require("./routes/reportRoutes");
const dashboardRoutes    = require("./routes/dashboardRoutes");

const app = express();

// Trust first proxy hop (e.g. Vite dev server, Nginx, Heroku, Cloudflare)
app.set("trust proxy", 1);

// ── Security ───────────────────────────────────────────────────────────────
app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Global rate limiter — 100 requests per 15 minutes per IP
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { code: "RATE_LIMIT_EXCEEDED", message: "Too many requests, please try again later." },
  },
});
app.use("/api", globalLimiter);

// Stricter limiter on auth routes — 20 requests per 15 minutes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: {
    success: false,
    error: { code: "RATE_LIMIT_EXCEEDED", message: "Too many authentication attempts, please try again later." },
  },
});
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/forgot-password", authLimiter);

// ── Parsers ────────────────────────────────────────────────────────────────
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

// ── Compression ────────────────────────────────────────────────────────────
app.use(compression());

// ── Logging ────────────────────────────────────────────────────────────────
if (process.env.NODE_ENV !== "test") {
  app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
}

// ── Static uploads ─────────────────────────────────────────────────────────
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ── Health check ───────────────────────────────────────────────────────────
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "College Management System API is running",
    environment: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString(),
  });
});

// ── API routes ─────────────────────────────────────────────────────────────
app.use("/api/auth",          authRoutes);
app.use("/api/departments",   departmentRoutes);
app.use("/api/students",      studentRoutes);
app.use("/api/faculty",       facultyRoutes);
app.use("/api/subjects",      subjectRoutes);
app.use("/api/attendance",    attendanceRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/reports",       reportRoutes);
app.use("/api/dashboard",     dashboardRoutes);

// ── 404 ─────────────────────────────────────────────────────────────────────
app.use(notFound);

// ── Global error handler ────────────────────────────────────────────────────
app.use(errorHandler);

module.exports = app;
