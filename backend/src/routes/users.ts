import { Router, Response } from "express";
import { prisma } from "../lib/prisma";
import bcrypt from "bcryptjs";
import { authenticate, requireRole, AuthRequest } from "../middleware/auth";

const router = Router();

// GET /api/users — Get users in tenant
router.get("/", authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { role: filterRole } = req.query;
      const userRole  = req.user!.role;
      const tenantId  = req.user!.tenant_id;

      // Super admin sees all
      // Institute admin + teacher see their institute only
      const where: any = {};

      if (userRole === "super_admin") {
        if (filterRole) where.role = filterRole as string;
      } else if (tenantId) {
        where.tenant_id = tenantId;
        if (filterRole) where.role = filterRole as string;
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

// PATCH /api/users/:id — Update user
router.patch("/:id", authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { name, phone, avatar_url } = req.body;

      if (req.user!.id !== req.params.id && req.user!.role !== "super_admin") {
        res.status(403).json({ error: "Cannot update other users", code: "FORBIDDEN" });
        return;
      }

      const user = await prisma.user.update({
        where: { id: req.params.id },
        data: {
          ...(name && { name }),
          ...(phone && { phone }),
          ...(avatar_url && { avatar_url }),
        },
        select: { id: true, name: true, email: true, role: true, phone: true, avatar_url: true },
      });
      res.json({ user });
    } catch (err) {
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

// PATCH /api/users/:id/toggle-active — Suspend/activate
router.patch("/:id/toggle-active", authenticate,
  requireRole("super_admin", "institute_admin"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const user = await prisma.user.findUnique({ where: { id: req.params.id } });
      if (!user) {
        res.status(404).json({ error: "User not found", code: "NOT_FOUND" });
        return;
      }

      const updated = await prisma.user.update({
        where: { id: req.params.id },
        data: { is_active: !user.is_active },
        select: { id: true, name: true, is_active: true },
      });
      res.json({ user: updated });
    } catch (err) {
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

// GET /api/users/students — Students in tenant
router.get("/students", authenticate,
  requireRole("super_admin", "institute_admin", "teacher"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const students = await prisma.user.findMany({
        where: {
          role: "student",
          tenant_id: req.user!.role === "super_admin" ? undefined : req.user!.tenant_id!,
        },
        select: {
          id: true, name: true, email: true, phone: true, avatar_url: true, created_at: true,
          enrollments: {
            select: { course_id: true, progress_percent: true, enrolled_at: true },
          },
        },
        orderBy: { created_at: "desc" },
      });
      res.json({ students });
    } catch (err) {
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

// POST /api/users/invite-teacher — Institute admin adds a teacher
router.post("/invite-teacher", authenticate,
  requireRole("institute_admin", "super_admin"),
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
          name,
          email,
          password_hash: passwordHash,
          role: "teacher",
          tenant_id: tenantId,
          is_active: true,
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