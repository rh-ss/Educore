import { Router, Response } from "express";
import { prisma } from "../lib/prisma";
import { authenticate, requireRole, AuthRequest } from "../middleware/auth";
import { validate } from "../lib/validate";
import { createReviewSchema } from "../lib/schemas";

const router = Router();

// GET /api/reviews/:courseId
router.get("/:courseId", async (req: any, res: Response): Promise<void> => {
  try {
    const courseId = String(req.params.courseId);
    const reviews  = await prisma.review.findMany({
      where:   { course_id: courseId },
      include: { student: { select: { id: true, name: true, avatar_url: true } } },
      orderBy: { created_at: "desc" },
      take:    50,
    });

    const avg = reviews.length
      ? reviews.reduce((a: number, r: any) => a + r.rating, 0) / reviews.length
      : 0;

    res.json({ reviews, avg: Math.round(avg * 10) / 10, total: reviews.length });
  } catch (err) {
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

// POST /api/reviews/:courseId
router.post("/:courseId", authenticate, requireRole("student"),
  validate(createReviewSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const courseId = String(req.params.courseId);
      const { rating, comment } = req.body;

      if (!rating || rating < 1 || rating > 5) {
        res.status(400).json({ error: "Rating must be 1-5", code: "INVALID_RATING" });
        return;
      }

      // Check enrolled
      const enrollment = await prisma.enrollment.findUnique({
        where: { student_id_course_id: { student_id: req.user!.id, course_id: courseId } },
      });
      if (!enrollment) {
        res.status(403).json({ error: "Must be enrolled to review", code: "NOT_ENROLLED" });
        return;
      }

      const course = await prisma.course.findUnique({ where: { id: courseId } });
      if (!course) {
        res.status(404).json({ error: "Course not found", code: "NOT_FOUND" });
        return;
      }

      const review = await prisma.review.upsert({
        where:  { student_id_course_id: { student_id: req.user!.id, course_id: courseId } },
        update: { rating: parseInt(rating), comment: comment || null },
        create: {
          course_id:  courseId,
          student_id: req.user!.id,
          tenant_id:  course.tenant_id,
          rating:     parseInt(rating),
          comment:    comment || null,
        },
        include: { student: { select: { id: true, name: true, avatar_url: true } } },
      });

      // Update institute rating
      const allReviews = await prisma.review.findMany({
        where: { course: { tenant_id: course.tenant_id } },
      });
      const avgRating = allReviews.reduce((a: number, r: any) => a + r.rating, 0) / allReviews.length;
      await prisma.institute.update({
        where: { id: course.tenant_id },
        data:  { rating: Math.round(avgRating * 10) / 10, total_reviews: allReviews.length },
      });

      res.status(201).json({ review });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

export default router;