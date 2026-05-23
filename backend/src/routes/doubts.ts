import { Router, Response } from "express";
import { prisma } from "../lib/prisma";
import { authenticate, requireRole, AuthRequest } from "../middleware/auth";
import { validate } from "../lib/validate";
import { createDoubtSchema, replyDoubtSchema } from "../lib/schemas";

const router = Router();

// GET /api/doubts — Get doubts for tenant
router.get("/", authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId  = req.user!.tenant_id;
    const { course_id, status } = req.query;
    const where: any = tenantId ? { tenant_id: tenantId } : {};
    if (course_id) where.course_id = String(course_id);
    if (status === "pending") where.reply = null;
    if (status === "answered") where.reply = { not: null };

    const doubts = await prisma.doubtMessage.findMany({
      where,
      include: {
        student: { select: { id: true, name: true, avatar_url: true } },
        course:  { select: { id: true, title: true } },
        replier: { select: { id: true, name: true } },
      },
      orderBy: { created_at: "desc" },
      take: 50,
    });
    res.json({ doubts });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

// POST /api/doubts — Student asks a question
router.post("/", authenticate, requireRole("student"),
  validate(createDoubtSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { course_id, message } = req.body;
      if (!course_id || !message) {
        res.status(400).json({ error: "course_id and message required", code: "MISSING_FIELDS" });
        return;
      }
      const course = await prisma.course.findUnique({ where: { id: String(course_id) } });
      if (!course) {
        res.status(404).json({ error: "Course not found", code: "NOT_FOUND" });
        return;
      }
      const doubt = await prisma.doubtMessage.create({
        data: {
          course_id:  String(course_id),
          student_id: req.user!.id,
          tenant_id:  course.tenant_id,
          message:    String(message),
        },
        include: {
          student: { select: { id: true, name: true, avatar_url: true } },
          course:  { select: { id: true, title: true } },
        },
      });
      res.status(201).json({ doubt });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

// PATCH /api/doubts/:id/reply — Teacher replies
router.patch("/:id/reply", authenticate,
  requireRole("teacher", "institute_admin", "super_admin"),
  validate(replyDoubtSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const id    = String(req.params.id);
      const { reply } = req.body;
      if (!reply) {
        res.status(400).json({ error: "Reply required", code: "MISSING_FIELDS" });
        return;
      }
      const doubt = await prisma.doubtMessage.update({
        where: { id },
        data:  { reply: String(reply), replied_by: req.user!.id },
        include: {
          student: { select: { id: true, name: true } },
          replier: { select: { id: true, name: true } },
        },
      });
      res.json({ doubt });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

export default router;