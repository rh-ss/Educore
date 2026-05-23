import { Router, Response } from "express";
import { prisma } from "../lib/prisma";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

// POST /api/courses/:id/progress
router.post("/:id/progress", authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const courseId = String(req.params.id);
      const { lessonId } = req.body;

      // Update enrollment progress
      const enrollment = await prisma.enrollment.findUnique({
        where: {
          student_id_course_id: {
            student_id: req.user!.id,
            course_id:  courseId,
          },
        },
        include: {
          course: {
            include: {
              modules: { include: { lessons: true } },
            },
          },
        },
      });

      if (!enrollment) {
        res.status(404).json({ error: "Not enrolled", code: "NOT_ENROLLED" });
        return;
      }

      // Calculate total lessons
      const totalLessons = enrollment.course.modules.reduce(
        (a, m) => a + m.lessons.length, 0
      );

      // Get completed lessons from answers field (reuse for progress)
      const completed: string[] = JSON.parse(
        String(enrollment.payment_id || "[]")
      ).filter((x: any) => typeof x === "string");

      if (!completed.includes(lessonId)) {
        completed.push(lessonId);
      }

      const percent = totalLessons > 0
        ? Math.round((completed.length / totalLessons) * 100)
        : 0;

      await prisma.enrollment.update({
        where: {
          student_id_course_id: {
            student_id: req.user!.id,
            course_id:  courseId,
          },
        },
        data: { progress_percent: percent },
      });

      res.json({ progress: percent, completed: completed.length, total: totalLessons });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

// GET /api/courses/:id/progress
router.get("/:id/progress", authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const courseId = String(req.params.id);

      const enrollment = await prisma.enrollment.findUnique({
        where: {
          student_id_course_id: {
            student_id: req.user!.id,
            course_id:  courseId,
          },
        },
      });

      res.json({
        enrolled: !!enrollment,
        progress: enrollment ? Number(enrollment.progress_percent) : 0,
      });
    } catch (err) {
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

export default router;