import { Router, Response } from "express";
import { prisma } from "../lib/prisma";
import { authenticate, requireRole, AuthRequest } from "../middleware/auth";
import { validate } from "../lib/validate";
import { createCourseSchema, createModuleSchema, createLessonSchema } from "../lib/schemas";

const router = Router();

// GET /api/courses
router.get("/", authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const role     = req.user!.role;
    const tenantId = req.user!.tenant_id;

    let where: any = {};
    if (role === "super_admin")          where = {};
    else if (role === "student")         where = { is_published: true };
    else if (!tenantId) { res.json({ courses: [] }); return; }
    else                                 where = { tenant_id: tenantId };

    const courses = await prisma.course.findMany({
      where,
      include: {
        teacher:   { select: { id: true, name: true, avatar_url: true } },
        institute: { select: { id: true, name: true, slug: true } },
        _count:    { select: { enrollments: true, modules: true } },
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
  validate(createCourseSchema),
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
          title, description, category,
          language:      language      || "Hindi",
          price:         price         || 0,
          is_free:       is_free       || false,
          thumbnail_url: thumbnail_url || null,
          tenant_id:     tenantId,
          teacher_id:    req.user!.id,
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
    const id = String(req.params.id);
    const course = await prisma.course.findUnique({
      where: { id },
      include: {
        teacher:   { select: { id: true, name: true, avatar_url: true } },
        institute: { select: { id: true, name: true, slug: true, city: true } },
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
      const id = String(req.params.id);
      const course = await prisma.course.update({ where: { id }, data: req.body });
      res.json({ course });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

// GET /api/courses/:id/progress
router.get("/:id/progress", authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const courseId = String(req.params.id);
    const enrollment = await prisma.enrollment.findUnique({
      where: { student_id_course_id: { student_id: req.user!.id, course_id: courseId } },
    });
    res.json({ enrolled: !!enrollment, progress: enrollment ? Number(enrollment.progress_percent) : 0 });
  } catch (err) {
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

// POST /api/courses/:id/progress
router.post("/:id/progress", authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const courseId = String(req.params.id);
    await prisma.enrollment.updateMany({
      where:  { student_id: req.user!.id, course_id: courseId },
      data:   { progress_percent: req.body.percent || 0 },
    });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

// POST /api/courses/:id/modules
router.post("/:id/modules", authenticate,
  requireRole("institute_admin", "teacher", "super_admin"),
  validate(createModuleSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const courseId = String(req.params.id);
      const { title, order_index } = req.body;
      const module = await prisma.module.create({
        data: {
          title,
          order_index: order_index || 0,
          course_id:   courseId,
          tenant_id:   String(req.user!.tenant_id!),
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
  validate(createLessonSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const moduleId = String(req.params.moduleId);
      const { title, type, video_url, duration_seconds, order_index, is_free_preview } = req.body;
      const lesson = await prisma.lesson.create({
        data: {
          title, type,
          video_url:        video_url        || null,
          duration_seconds: duration_seconds || null,
          order_index:      order_index      || 0,
          is_free_preview:  is_free_preview  || false,
          module_id:        moduleId,
          tenant_id:        String(req.user!.tenant_id!),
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
      const courseId = String(req.params.id);
      const course = await prisma.course.findUnique({ where: { id: courseId } });
      if (!course) {
        res.status(404).json({ error: "Course not found", code: "NOT_FOUND" });
        return;
      }
      if (!course.is_free) {
        res.status(400).json({ error: "This course requires payment", code: "PAYMENT_REQUIRED" });
        return;
      }
      const enrollment = await prisma.enrollment.upsert({
        where:  { student_id_course_id: { student_id: req.user!.id, course_id: courseId } },
        update: {},
        create: { student_id: req.user!.id, course_id: courseId, tenant_id: course.tenant_id },
      });

      // Send notification to student
      await prisma.notification.create({
        data: {
          user_id:   req.user!.id,
          tenant_id: course.tenant_id,
          title:     "Successfully Enrolled! 🎓",
          body:      `You have enrolled in "${course.title}". Start learning now!`,
        },
      }).catch(console.error); // non-blocking

      res.status(201).json({ enrollment });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

// PATCH /api/courses/:id/assign-teacher
router.patch("/:id/assign-teacher", authenticate,
  requireRole("institute_admin", "super_admin"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const courseId  = String(req.params.id);
      const { teacher_id } = req.body;

      if (!teacher_id) {
        res.status(400).json({ error: "teacher_id required", code: "MISSING_FIELDS" });
        return;
      }

      // Verify teacher belongs to same institute
      const teacher = await prisma.user.findUnique({
        where: { id: String(teacher_id) },
        select: { id: true, name: true, role: true, tenant_id: true },
      });

      if (!teacher || teacher.role !== "teacher") {
        res.status(404).json({ error: "Teacher not found", code: "NOT_FOUND" });
        return;
      }

      if (req.user!.role !== "super_admin" && teacher.tenant_id !== req.user!.tenant_id) {
        res.status(403).json({ error: "Teacher not in your institute", code: "FORBIDDEN" });
        return;
      }

      const course = await prisma.course.update({
        where: { id: courseId },
        data:  { teacher_id: String(teacher_id) },
        include: { teacher: { select: { id: true, name: true, avatar_url: true } } },
      });

      res.json({ course, message: `Course assigned to ${teacher.name}` });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

export default router;