import express      from "express";
import cors         from "cors";
import helmet       from "helmet";
import morgan       from "morgan";
import dotenv       from "dotenv";

dotenv.config();

import authRoutes        from "./routes/auth";
import instituteRoutes   from "./routes/institutes";
import courseRoutes      from "./routes/courses";
import videoRoutes from "./routes/video";
import paymentRoutes     from "./routes/payments";
import userRoutes        from "./routes/users";
import testRoutes        from "./routes/tests";
import marketplaceRoutes from "./routes/marketplace";
import liveRoutes from "./routes/live";
import progressRoutes    from "./routes/progress";
import enrollmentRoutes  from "./routes/enrollments";
import doubtRoutes from "./routes/doubts";
import notificationRoutes from "./routes/notifications";
import reviewRoutes from "./routes/reviews";


import {
  globalLimiter,
  authLimiter,
  sanitizeInput,
  preventSQLInjection,
  securityHeaders,
  checkRequestSize,
  detectAttacks,
} from "./middleware/security";

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Trust proxy (for rate limiting behind reverse proxy) ───────
app.set("trust proxy", 1);

// ── Security middleware (order matters!) ───────────────────────
app.use(detectAttacks);
app.use(securityHeaders);
app.use(helmet({
  contentSecurityPolicy: false, // we set our own above
  crossOriginEmbedderPolicy: false,
}));

// ── CORS ───────────────────────────────────────────────────────
const allowedOrigins = [
  process.env.FRONTEND_URL || "http://localhost:3000",
  "http://localhost:3000",
  "http://localhost:3001",
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  methods: ["GET","POST","PUT","PATCH","DELETE","OPTIONS"],
  allowedHeaders: ["Content-Type","Authorization","X-Requested-With"],
}));

// ── Body parsing + size limits ─────────────────────────────────
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(checkRequestSize);

// ── Input sanitization ─────────────────────────────────────────
app.use(sanitizeInput);
app.use(preventSQLInjection);

// ── Rate limiting ──────────────────────────────────────────────
app.use(globalLimiter);

// ── Logging ───────────────────────────────────────────────────
if (process.env.NODE_ENV !== "production") {
  app.use(morgan("dev"));
}

// ── Health check ──────────────────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({
    status:    "ok",
    timestamp: new Date().toISOString(),
    version:   "1.0.0",
    env:       process.env.NODE_ENV,
  });
});

// ── Routes ────────────────────────────────────────────────────
app.use("/api/auth",        authLimiter, authRoutes);
app.use("/api/institutes",  instituteRoutes);
app.use("/api/courses",     courseRoutes);
app.use("/api/enrollments", enrollmentRoutes);
app.use("/api/video", videoRoutes);
app.use("/api/payments",    paymentRoutes);
app.use("/api/users",       userRoutes);
app.use("/api/tests",       testRoutes);
app.use("/api/marketplace", marketplaceRoutes);
app.use("/api/live", liveRoutes);
app.use("/api/doubts", doubtRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/reviews", reviewRoutes);

// ── 404 handler ───────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: "Route not found", code: "NOT_FOUND" });
});

// ── Global error handler ──────────────────────────────────────
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("Unhandled error:", err);

  // Don't expose internal errors in production
  const message = process.env.NODE_ENV === "production"
    ? "Internal server error"
    : err.message;

  res.status(err.status || 500).json({
    error: message,
    code:  "SERVER_ERROR",
  });
});

// ── Start server ──────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 EduCore Backend running on http://localhost:${PORT}`);
  console.log(`🔒 Security: Rate limiting, XSS protection, SQL injection prevention`);
  console.log(`📊 Environment: ${process.env.NODE_ENV}`);
  console.log(`🔗 Health: http://localhost:${PORT}/health\n`);
});

export default app;