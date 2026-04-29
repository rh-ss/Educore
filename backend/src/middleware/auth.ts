import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthRequest extends Request {
  user?: {
    id:        string;
    email:     string;
    role:      string;
    tenant_id: string | null;
  };
}

// In-memory token blacklist (use Redis in production)
const blacklistedTokens = new Set<string>();

export const blacklistToken = (token: string) => {
  blacklistedTokens.add(token);
  // Clean up after token expiry (7 days)
  setTimeout(() => blacklistedTokens.delete(token), 7 * 24 * 60 * 60 * 1000);
};

export const authenticate = (
  req:  AuthRequest,
  res:  Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;
  const token      = authHeader?.split(" ")[1];

  if (!token) {
    res.status(401).json({ error: "No token provided", code: "UNAUTHORIZED" });
    return;
  }

  // Check blacklist
  if (blacklistedTokens.has(token)) {
    res.status(401).json({ error: "Token revoked", code: "TOKEN_REVOKED" });
    return;
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      id:        string;
      email:     string;
      role:      string;
      tenant_id: string | null;
    };
    req.user = decoded;
    next();
  } catch (err: any) {
    if (err.name === "TokenExpiredError") {
      res.status(401).json({ error: "Token expired", code: "TOKEN_EXPIRED" });
    } else {
      res.status(401).json({ error: "Invalid token", code: "INVALID_TOKEN" });
    }
  }
};

export const requireRole = (...roles: string[]) =>
  (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({ error: "Access denied", code: "FORBIDDEN" });
      return;
    }
    next();
  };

export const tenantScope = (
  req:  AuthRequest,
  res:  Response,
  next: NextFunction
): void => {
  if (req.user?.role !== "super_admin" && !req.user?.tenant_id) {
    res.status(403).json({ error: "No tenant assigned", code: "NO_TENANT" });
    return;
  }
  next();
};