import rateLimit from "express-rate-limit";
import { Request, Response, NextFunction } from "express";

export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: "Too many requests. Please try again later.", code: "RATE_LIMITED" },
  standardHeaders: true,
  legacyHeaders: false,
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: "Too many login attempts. Please wait 15 minutes.", code: "AUTH_RATE_LIMITED" },
  standardHeaders: true,
  legacyHeaders: false,
});

export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  message: { error: "API rate limit exceeded.", code: "API_RATE_LIMITED" },
});

// XSS sanitize — only body, not query (query is read-only)
export const sanitizeInput = (req: Request, _res: Response, next: NextFunction): void => {
  const sanitize = (obj: any): any => {
    if (typeof obj === "string") {
      return obj
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
        .replace(/javascript:/gi, "")
        .replace(/on\w+\s*=/gi, "")
        .trim();
    }
    if (Array.isArray(obj)) return obj.map(sanitize);
    if (obj && typeof obj === "object") {
      const clean: any = {};
      for (const key of Object.keys(obj)) {
        clean[key] = sanitize(obj[key]);
      }
      return clean;
    }
    return obj;
  };

  if (req.body) req.body = sanitize(req.body);
  next();
};

// SQL injection check — read only, don't modify
export const preventSQLInjection = (req: Request, res: Response, next: NextFunction): void => {
  const sqlPatterns = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION)\b)/i,
    /(--|\/\*|\*\/|xp_)/i,
    /(\bOR\b\s+\d+\s*=\s*\d+)/i,
    /(\bAND\b\s+\d+\s*=\s*\d+)/i,
  ];

  const checkValue = (val: any): boolean => {
    if (typeof val !== "string") return false;
    return sqlPatterns.some(p => p.test(val));
  };

  const checkObj = (obj: any): boolean => {
    if (!obj || typeof obj !== "object") return false;
    return Object.values(obj).some(v =>
      typeof v === "string" ? checkValue(v) :
      typeof v === "object" ? checkObj(v) : false
    );
  };

  // Only check body — don't touch query
  if (checkObj(req.body)) {
    res.status(400).json({ error: "Invalid input detected", code: "INVALID_INPUT" });
    return;
  }
  next();
};

export const securityHeaders = (_req: Request, res: Response, next: NextFunction): void => {
  res.setHeader("X-Content-Type-Options",  "nosniff");
  res.setHeader("X-Frame-Options",         "DENY");
  res.setHeader("X-XSS-Protection",        "1; mode=block");
  res.setHeader("Referrer-Policy",         "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy",      "geolocation=(), microphone=(), camera=()");
  next();
};

export const checkRequestSize = (req: Request, res: Response, next: NextFunction): void => {
  const contentLength = parseInt(req.headers["content-length"] || "0");
  if (contentLength > 10 * 1024 * 1024) {
    res.status(413).json({ error: "Request too large", code: "PAYLOAD_TOO_LARGE" });
    return;
  }
  next();
};

export const detectAttacks = (req: Request, res: Response, next: NextFunction): void => {
  const urlPatterns = ["../", "..\\", "%2e%2e", "%252e"];
  if (urlPatterns.some(p => req.url.toLowerCase().includes(p))) {
    res.status(400).json({ error: "Invalid request", code: "INVALID_REQUEST" });
    return;
  }
  next();
};