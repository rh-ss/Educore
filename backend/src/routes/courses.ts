import { Router, Response } from "express";
import { prisma } from "../lib/prisma";
import { authenticate, requireRole, AuthRequest } from "../middleware/auth";

const router = Router();

// GET /api/courses
router.get("/", authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const role = req.user!.role;
    const tenantId = req.user!.tenant_id;

    let where: any = {};

    if (role === "super_admin") {
      where = {};
    } else if (role === "student") {
      // Students see ALL published courses regardless of tenant
      where = { is_published: true };
    } else if (!tenantId) {
      res.json({ courses: [] });
      return;
    } else {
      where = { tenant_id: tenantId };
    }

    const courses = await prisma.course.findMany({
      where,
      include: {
        teacher: { select: { id: true, name: true, avatar_url: true } },
        _count: { select: { enrollments: true, modules: true } },
      },
      orderBy: { created_at: "desc" },
    });

    res.json({ courses });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

// POST /api/courses
router.post("/", authenticate,
  requireRole("institute_admin", "teacher", "super_admin"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { title, description, category, language, price, is_free, thumbnail_url } = req.body;
      const tenantId = req.user!.tenant_id;

      if (!title || !description || !category) {
        res.status(400).json({ error: "Title, description, category required", code: "MISSING_FIELDS" });
        return;
      }

      if (!tenantId) {
        res.status(400).json({ error: "No institute found. Please create an institute first.", code: "NO_TENANT" });
        return;
      }

      const course = await prisma.course.create({
        data: {
          title,
          description,
          category,
          language: language || "Hindi",
          price: price || 0,
          is_free: is_free || false,
          thumbnail_url: thumbnail_url || null,
          tenant_id: tenantId,
          teacher_id: req.user!.id,
        },
      });

      res.status(201).json({ course });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

// GET /api/courses/:id
router.get("/:id", authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const course = await prisma.course.findUnique({
      where: { id: req.params.id },
      include: {
        teacher: { select: { id: true, name: true, avatar_url: true } },
        modules: {
          orderBy: { order_index: "asc" },
          include: { lessons: { orderBy: { order_index: "asc" } } },
        },
        _count: { select: { enrollments: true } },
      },
    });
    if (!course) {
      res.status(404).json({ error: "Course not found", code: "NOT_FOUND" });
      return;
    }
    res.json({ course });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

// PATCH /api/courses/:id
router.patch("/:id", authenticate,
  requireRole("institute_admin", "teacher", "super_admin"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const course = await prisma.course.update({
        where: { id: req.params.id },
        data: req.body,
      });
      res.json({ course });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

// POST /api/courses/:id/modules
router.post("/:id/modules", authenticate,
  requireRole("institute_admin", "teacher", "super_admin"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { title, order_index } = req.body;
      const module = await prisma.module.create({
        data: {
          title,
          order_index: order_index || 0,
          course_id: req.params.id,
          tenant_id: req.user!.tenant_id!,
        },
      });
      res.status(201).json({ module });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

// POST /api/courses/modules/:moduleId/lessons
router.post("/modules/:moduleId/lessons", authenticate,
  requireRole("institute_admin", "teacher", "super_admin"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { title, type, video_url, duration_seconds, order_index, is_free_preview } = req.body;
      const lesson = await prisma.lesson.create({
        data: {
          title, type,
          video_url: video_url || null,
          duration_seconds: duration_seconds || null,
          order_index: order_index || 0,
          is_free_preview: is_free_preview || false,
          module_id: req.params.moduleId,
          tenant_id: req.user!.tenant_id!,
        },
      });
      res.status(201).json({ lesson });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

// POST /api/courses/:id/enroll
router.post("/:id/enroll", authenticate, requireRole("student"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const course = await prisma.course.findUnique({ where: { id: req.params.id } });
      if (!course) {
        res.status(404).json({ error: "Course not found", code: "NOT_FOUND" });
        return;
      }
      if (!course.is_free) {
        res.status(400).json({ error: "This course requires payment", code: "PAYMENT_REQUIRED" });
        return;
      }

      const enrollment = await prisma.enrollment.upsert({
        where: { student_id_course_id: { student_id: req.user!.id, course_id: req.params.id } },
        update: {},
        create: {
          student_id: req.user!.id,
          course_id: req.params.id,
          tenant_id: course.tenant_id,
        },
      });
      res.status(201).json({ enrollment });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

export default router;