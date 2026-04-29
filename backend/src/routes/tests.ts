import { Router, Response } from "express";
import { prisma } from "../lib/prisma";
import { authenticate, requireRole, AuthRequest } from "../middleware/auth";

const router = Router();

// GET /api/tests
router.get("/", authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const where = req.user!.role === "student" && !req.user!.tenant_id
      ? { is_published: true }
      : req.user!.role === "student"
      ? { tenant_id: req.user!.tenant_id!, is_published: true }
      : req.user!.tenant_id
      ? { tenant_id: req.user!.tenant_id! }
      : {};

    const tests = await prisma.test.findMany({
      where,
      include: {
        _count: { select: { questions: true, attempts: true } },
        creator: { select: { id: true, name: true } },
      },
      orderBy: { created_at: "desc" },
    });
    res.json({ tests });
  } catch (err) {
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

// POST /api/tests
router.post("/", authenticate,
  requireRole("institute_admin", "teacher", "super_admin"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { title, duration_minutes, total_marks, passing_marks, course_id } = req.body;
      const tenantId = req.user!.tenant_id;

      if (!title) {
        res.status(400).json({ error: "Title required", code: "MISSING_FIELDS" });
        return;
      }
      if (!tenantId) {
        res.status(400).json({ error: "No institute found", code: "NO_TENANT" });
        return;
      }

      const test = await prisma.test.create({
        data: {
          title,
          duration_minutes: parseInt(duration_minutes) || 60,
          total_marks:      parseInt(total_marks)      || 100,
          passing_marks:    parseInt(passing_marks)     || 35,
          tenant_id:        tenantId,
          created_by:       req.user!.id,
          course_id:        course_id || null,
          is_published:     false,
        },
      });

      res.status(201).json({ test });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

// PATCH /api/tests/:id
router.patch("/:id", authenticate,
  requireRole("institute_admin", "teacher", "super_admin"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const test = await prisma.test.update({
        where: { id: req.params.id },
        data:  req.body,
      });
      res.json({ test });
    } catch (err) {
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

// POST /api/tests/:id/questions — Add questions
router.post("/:id/questions", authenticate,
  requireRole("institute_admin", "teacher", "super_admin"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { question_text, option_a, option_b, option_c, option_d, correct_option, marks, negative_marks, explanation } = req.body;

      const question = await prisma.question.create({
        data: {
          test_id:       req.params.id,
          tenant_id:     req.user!.tenant_id!,
          question_text,
          option_a,
          option_b,
          option_c,
          option_d,
          correct_option,
          marks:          parseInt(marks)          || 4,
          negative_marks: parseInt(negative_marks) || 1,
          explanation:    explanation || null,
        },
      });

      res.status(201).json({ question });
    } catch (err) {
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

// GET /api/tests/:id — Get test with questions
router.get("/:id", authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const test = await prisma.test.findUnique({
      where: { id: req.params.id },
      include: {
        questions: req.user!.role === "student"
          ? { select: { id: true, question_text: true, option_a: true, option_b: true, option_c: true, option_d: true, marks: true, negative_marks: true } }
          : true,
      },
    });
    if (!test) {
      res.status(404).json({ error: "Test not found", code: "NOT_FOUND" });
      return;
    }
    res.json({ test });
  } catch (err) {
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

// POST /api/tests/:id/attempt/start
router.post("/:id/attempt/start", authenticate, requireRole("student"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const attempt = await prisma.testAttempt.create({
        data: {
          test_id: req.params.id,
          student_id: req.user!.id,
          tenant_id: req.user!.tenant_id!,
        },
      });
      res.status(201).json({ attempt });
    } catch (err) {
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

// POST /api/tests/attempt/:attemptId/submit
router.post("/attempt/:attemptId/submit", authenticate, requireRole("student"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { answers } = req.body; // { questionId: "a"|"b"|"c"|"d" }

      const attempt = await prisma.testAttempt.findUnique({
        where: { id: req.params.attemptId },
        include: { test: { include: { questions: true } } },
      });

      if (!attempt) {
        res.status(404).json({ error: "Attempt not found", code: "NOT_FOUND" });
        return;
      }

      // Calculate score
      let score = 0;
      attempt.test.questions.forEach((q: {
        id: string;
        correct_option: string;
        marks: number;
        negative_marks: any;
        }) => {
        const ans = answers[q.id];
        if (ans === q.correct_option) score += q.marks;
        else if (ans) score -= Number(q.negative_marks);
      });

      const updated = await prisma.testAttempt.update({
        where: { id: req.params.attemptId },
        data: { submitted_at: new Date(), score, answers },
      });

      res.json({ attempt: updated, score });
    } catch (err) {
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

export default router;