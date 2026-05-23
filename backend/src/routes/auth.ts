import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma";
import { sendWelcomeEmail } from "../lib/email";
import { authenticate, AuthRequest, blacklistToken } from "../middleware/auth";
import { validate } from "../lib/validate";
import { registerSchema, loginSchema, changePasswordSchema } from "../lib/schemas";

const router = Router();

const signTokens = (user: {
  id: string; email: string; role: string; tenant_id: string | null;
}) => {
  const access = jwt.sign(
    { id: user.id, email: user.email, role: user.role, tenant_id: user.tenant_id },
    process.env.JWT_SECRET!,
    { expiresIn: "7d" }
  );
  const refresh = jwt.sign(
    { id: user.id },
    process.env.JWT_REFRESH_SECRET!,
    { expiresIn: "30d" }
  );
  return { access, refresh };
};

// POST /api/auth/register
router.post("/register", validate(registerSchema), async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, role, tenant_id, phone } = req.body;

    if (!name || !email || !password || !role) {
      res.status(400).json({ error: "Missing required fields", code: "MISSING_FIELDS" });
      return;
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      res.status(409).json({ error: "Email already exists", code: "EMAIL_EXISTS" });
      return;
    }

    const password_hash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: { name, email, password_hash, role, tenant_id: tenant_id || null, phone: phone || null },
      select: { id: true, email: true, name: true, role: true, tenant_id: true, avatar_url: true, phone: true, created_at: true },
    });

    const tokens = signTokens(user);

    // Send welcome email (non-blocking)
    sendWelcomeEmail(user.name, user.email, user.role).catch(console.error);

    res.status(201).json({ user, accessToken: tokens.access, refreshToken: tokens.refresh });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

// POST /api/auth/login
router.post("/login", validate(loginSchema), async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: "Email and password required", code: "MISSING_FIELDS" });
      return;
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      res.status(401).json({ error: "Invalid credentials", code: "INVALID_CREDENTIALS" });
      return;
    }

    if (!user.is_active) {
      res.status(403).json({ error: "Account suspended", code: "ACCOUNT_SUSPENDED" });
      return;
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      res.status(401).json({ error: "Invalid credentials", code: "INVALID_CREDENTIALS" });
      return;
    }

    const tokens = signTokens(user);

    res.json({
      user: {
        id: user.id, email: user.email, name: user.name,
        role: user.role, tenant_id: user.tenant_id,
        avatar_url: user.avatar_url, phone: user.phone,
      },
      accessToken: tokens.access,
      refreshToken: tokens.refresh,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

// POST /api/auth/refresh
router.post("/refresh", async (req: Request, res: Response): Promise<void> => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      res.status(400).json({ error: "Refresh token required", code: "MISSING_TOKEN" });
      return;
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as { id: string };
    const user = await prisma.user.findUnique({ where: { id: decoded.id } });

    if (!user) {
      res.status(401).json({ error: "User not found", code: "USER_NOT_FOUND" });
      return;
    }

    const tokens = signTokens(user);
    res.json({ accessToken: tokens.access, refreshToken: tokens.refresh });
  } catch {
    res.status(401).json({ error: "Invalid refresh token", code: "INVALID_TOKEN" });
  }
});

// GET /api/auth/me
router.get("/me", authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: { id: true, email: true, name: true, role: true, tenant_id: true, avatar_url: true, phone: true, created_at: true },
    });
    if (!user) {
      res.status(404).json({ error: "User not found", code: "USER_NOT_FOUND" });
      return;
    }
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

// POST /api/auth/logout — blacklist the token
router.post("/logout", authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (token) blacklistToken(token);
    res.json({ message: "Logged out successfully" });
  } catch (err) {
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

// POST /api/auth/change-password
router.post("/change-password", validate(changePasswordSchema), authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      res.status(400).json({ error: "Both passwords required", code: "MISSING_FIELDS" });
      return;
    }

    if (newPassword.length < 8) {
      res.status(400).json({ error: "Password must be at least 8 characters", code: "WEAK_PASSWORD" });
      return;
    }

    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(newPassword)) {
      res.status(400).json({ error: "Password must have uppercase, lowercase and number", code: "WEAK_PASSWORD" });
      return;
    }

    const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
    if (!user) {
      res.status(404).json({ error: "User not found", code: "NOT_FOUND" });
      return;
    }

    const valid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!valid) {
      res.status(401).json({ error: "Current password is incorrect", code: "INVALID_PASSWORD" });
      return;
    }

    const newHash = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { id: req.user!.id },
      data: { password_hash: newHash },
    });

    res.json({ message: "Password changed successfully" });
  } catch (err) {
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

// POST /api/auth/google — Google OAuth handler
router.post("/google", async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, name, avatar, googleId } = req.body;

    if (!email) {
      res.status(400).json({ error: "Email required", code: "MISSING_FIELDS" });
      return;
    }

    let user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          name:          name || email.split("@")[0],
          password_hash: await bcrypt.hash(googleId + "google", 12),
          role:          "student",
          avatar_url:    avatar || null,
          is_active:     true,
        },
      });
    } else if (avatar && !user.avatar_url) {
      user = await prisma.user.update({
        where: { id: user.id },
        data:  { avatar_url: avatar },
      });
    }

    if (!user.is_active) {
      res.status(403).json({ error: "Account suspended", code: "SUSPENDED" });
      return;
    }

    const access = jwt.sign(
      { id: user.id, email: user.email, role: user.role, tenant_id: user.tenant_id },
      process.env.JWT_SECRET!,
      { expiresIn: "7d" }
    );
    const refresh = jwt.sign(
      { id: user.id },
      process.env.JWT_REFRESH_SECRET!,
      { expiresIn: "30d" }
    );

    res.json({
      user: {
        id: user.id, email: user.email, name: user.name,
        role: user.role, tenant_id: user.tenant_id, avatar_url: user.avatar_url,
      },
      accessToken:  access,
      refreshToken: refresh,
    });
  } catch (err) {
    console.error("Google auth error:", err);
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

export default router;