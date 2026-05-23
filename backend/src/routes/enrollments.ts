import { Router, Response } from "express";
import { prisma } from "../lib/prisma";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

// GET /api/enrollments/my — Student's enrollments with progress
router.get("/my", authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const enrollments = await prisma.enrollment.findMany({
      where:   { student_id: req.user!.id },
      include: { course: { select: { id: true, title: true, thumbnail_url: true, category: true, language: true } } },
      orderBy: { enrolled_at: "desc" },
    });
    res.json({ enrollments });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

// GET /api/enrollments/check/:courseId — Check if student enrolled
router.get("/check/:courseId", authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const enrollment = await prisma.enrollment.findUnique({
      where: {
        student_id_course_id: {
          student_id: req.user!.id,
          course_id:  String(req.params.courseId),
        },
      },
    });
    res.json({ enrolled: !!enrollment, progress: enrollment ? Number(enrollment.progress_percent) : 0 });
  } catch (err) {
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

export default router;