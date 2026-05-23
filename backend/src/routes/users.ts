import { Router, Response } from "express";
import { prisma } from "../lib/prisma";
import bcrypt from "bcryptjs";
import { authenticate, requireRole, AuthRequest } from "../middleware/auth";
import { validate } from "../lib/validate";
import { inviteTeacherSchema, updateUserSchema } from "../lib/schemas";

const router = Router();

// GET /api/users
router.get("/", authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { role: filterRole } = req.query;
      const userRole = req.user!.role;
      const tenantId = req.user!.tenant_id;

      const where: any = {};

      if (userRole === "super_admin") {
        if (filterRole) where.role = String(filterRole);
      } else if (tenantId) {
        where.tenant_id = tenantId;
        if (filterRole) where.role = String(filterRole);
      } else {
        res.json({ users: [] });
        return;
      }

      const users = await prisma.user.findMany({
        where,
        select: {
          id:         true,
          name:       true,
          email:      true,
          role:       true,
          tenant_id:  true,
          avatar_url: true,
          phone:      true,
          is_active:  true,
          created_at: true,
          _count: { select: { enrollments: true } },
        },
        orderBy: { created_at: "desc" },
        take: 500,
      });

      res.json({ users });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

// PATCH /api/users/:id
router.patch("/:id", authenticate, validate(updateUserSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const id = String(req.params.id);
      const { name, phone, avatar_url } = req.body;

      if (req.user!.id !== id && req.user!.role !== "super_admin") {
        res.status(403).json({ error: "Cannot update other users", code: "FORBIDDEN" });
        return;
      }

      const user = await prisma.user.update({
        where: { id },
        data: {
          ...(name && { name }),
          ...(phone && { phone }),
          ...(avatar_url && { avatar_url }),
        },
        select: { id: true, name: true, email: true, role: true, phone: true, avatar_url: true },
      });
      res.json({ user });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

// PATCH /api/users/:id/toggle-active
router.patch("/:id/toggle-active", authenticate,
  requireRole("super_admin", "institute_admin"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const id = String(req.params.id);
      const user = await prisma.user.findUnique({ where: { id } });
      if (!user) {
        res.status(404).json({ error: "User not found", code: "NOT_FOUND" });
        return;
      }

      const updated = await prisma.user.update({
        where: { id },
        data: { is_active: !user.is_active },
        select: { id: true, name: true, is_active: true },
      });
      res.json({ user: updated });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

// POST /api/users/invite-teacher
router.post("/invite-teacher", authenticate,
  requireRole("institute_admin", "super_admin"),
  validate(inviteTeacherSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { name, email, password } = req.body;
      const tenantId = req.user!.tenant_id;

      if (!name || !email || !password) {
        res.status(400).json({ error: "Name, email, password required", code: "MISSING_FIELDS" });
        return;
      }
      if (!tenantId) {
        res.status(400).json({ error: "No institute found", code: "NO_TENANT" });
        return;
      }

      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        res.status(409).json({ error: "Email already registered", code: "EMAIL_EXISTS" });
        return;
      }

      const passwordHash = await bcrypt.hash(password, 12);
      const teacher = await prisma.user.create({
        data: {
          name, email,
          password_hash: passwordHash,
          role:          "teacher",
          tenant_id:     tenantId,
          is_active:     true,
        },
        select: { id: true, name: true, email: true, role: true, tenant_id: true, created_at: true },
      });

      res.status(201).json({ user: teacher, message: "Teacher added successfully" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

export default router;