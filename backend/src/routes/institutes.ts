import { Router, Response } from "express";
import { prisma } from "../lib/prisma";
import { authenticate, requireRole, AuthRequest } from "../middleware/auth";

const router = Router();

// GET /api/institutes — Super admin gets all, institute_admin gets own
router.get("/", authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user!.role === "super_admin") {
      const institutes = await prisma.institute.findMany({
        include: { owner: { select: { id: true, name: true, email: true } } },
        orderBy: { created_at: "desc" },
      });
      res.json({ institutes });
    } else {
      const institute = await prisma.institute.findFirst({
        where: { owner_id: req.user!.id },
      });
      res.json({ institutes: institute ? [institute] : [] });
    }
  } catch (err) {
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

// POST /api/institutes — Create institute (super_admin or institute_admin self-onboard)
router.post("/", authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, slug, primary_color, logo_url } = req.body;

    if (!name || !slug) {
      res.status(400).json({ error: "Name and slug required", code: "MISSING_FIELDS" });
      return;
    }

    const existing = await prisma.institute.findUnique({ where: { slug } });
    if (existing) {
      res.status(409).json({ error: "Slug already taken", code: "SLUG_EXISTS" });
      return;
    }

    const institute = await prisma.institute.create({
      data: {
        name, slug,
        primary_color: primary_color || "#6366f1",
        logo_url: logo_url || null,
        owner_id: req.user!.id,
      },
    });

    // Update user's tenant_id
    await prisma.user.update({
      where: { id: req.user!.id },
      data: { tenant_id: institute.id },
    });

    res.status(201).json({ institute });
  } catch (err) {
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

// GET /api/institutes/:id
router.get("/:id", authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const institute = await prisma.institute.findUnique({
      where: { id: req.params.id },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        courses: { select: { id: true, title: true, is_published: true } },
      },
    });
    if (!institute) {
      res.status(404).json({ error: "Institute not found", code: "NOT_FOUND" });
      return;
    }
    res.json({ institute });
  } catch (err) {
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

// PATCH /api/institutes/:id
router.patch("/:id", authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, logo_url, primary_color, razorpay_account_id } = req.body;
    const institute = await prisma.institute.update({
      where: { id: req.params.id },
      data: {
        ...(name && { name }),
        ...(logo_url && { logo_url }),
        ...(primary_color && { primary_color }),
        ...(razorpay_account_id && { razorpay_account_id }),
      },
    });
    res.json({ institute });
  } catch (err) {
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

// GET /api/institutes/:id/stats
router.get("/:id/stats", authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = String(req.user!.tenant_id!);
    const userId      = String(req.params.userId);
    const instituteId = String(req.params.instituteId);
    const [courses, students, revenue] = await Promise.all([
      prisma.course.count({ where: { tenant_id: tenantId } }),
      prisma.enrollment.count({ where: { tenant_id: tenantId } }),
      prisma.payment.aggregate({
        where: { tenant_id: tenantId, status: "paid" },
        _sum: { amount: true },
      }),
    ]);
    res.json({
      stats: {
        total_courses: courses,
        total_students: students,
        total_revenue: revenue._sum?.amount || 0,
      },
    });
  } catch (err) {
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

// Temp: assign tenant to user
router.patch("/assign-tenant/:userId/:instituteId",
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const tenantId = String(req.user!.tenant_id!);
      const userId      = String(req.params.userId);
      const instituteId = String(req.params.instituteId);
      const user = await prisma.user.update({
        where: { id: req.params.userId },
        data: { tenant_id: req.params.instituteId },
      });
      res.json({ user });
    } catch (err) {
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

// Fix tenant assignment - NO AUTH needed (temporary)
router.post("/fix-tenant",
  async (req: any, res: Response): Promise<void> => {
    try {
      const { userId, instituteId } = req.body;
      if (!userId || !instituteId) {
        res.status(400).json({ error: "userId and instituteId required" });
        return;
      }
      const user = await prisma.user.update({
        where: { id: userId },
        data: { tenant_id: instituteId },
        select: { id: true, name: true, tenant_id: true },
      });
      res.json({ user });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

// PATCH /api/institutes/:id/profile — Update full institute profile
router.patch("/:id/profile", authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { name, description, city, state, phone, website, established_year, banner_url, subjects, primary_color, logo_url } = req.body;

      const institute = await prisma.institute.update({
        where: { id: req.params.id },
        data: {
          ...(name              && { name }),
          ...(description       && { description }),
          ...(city              && { city }),
          ...(state             && { state }),
          ...(phone             && { phone }),
          ...(website           && { website }),
          ...(established_year  && { established_year: parseInt(established_year) }),
          ...(banner_url        && { banner_url }),
          ...(subjects          && { subjects }),
          ...(primary_color     && { primary_color }),
          ...(logo_url          && { logo_url }),
        },
      });

      res.json({ institute });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

export default router;