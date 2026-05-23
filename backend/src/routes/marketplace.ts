import { Router, Request, Response } from "express";
import { prisma } from "../lib/prisma";

const router = Router();

// GET /api/marketplace/institutes — Search & filter institutes
router.get("/institutes", async (req: Request, res: Response): Promise<void> => {
  try {
    const { search, city, state, subject, min_fee, max_fee, page = "1", limit = "12" } = req.query;

    const where: any = { is_active: true };

    if (search) {
      where.OR = [
        { name:        { contains: search as string, mode: "insensitive" } },
        { description: { contains: search as string, mode: "insensitive" } },
        { city:        { contains: search as string, mode: "insensitive" } },
      ];
    }
    if (city)    where.city  = { contains: city as string,  mode: "insensitive" };
    if (state)   where.state = { contains: state as string, mode: "insensitive" };
    if (subject) where.subjects = { has: subject as string };

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const [institutes, total] = await Promise.all([
      prisma.institute.findMany({
        where,
        include: {
          owner: { select: { id: true, name: true, avatar_url: true } },
          courses: {
            where: { is_published: true },
            select: { id: true, title: true, price: true, is_free: true, category: true },
            take: 6,
          },
          _count: { select: { courses: true } },
        },
        orderBy: { rating: "desc" },
        skip,
        take: parseInt(limit as string),
      }),
      prisma.institute.count({ where }),
    ]);

    res.json({ institutes, total, page: parseInt(page as string), limit: parseInt(limit as string) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

// GET /api/marketplace/institutes/:slug — Public institute page
router.get("/institutes/:slug", async (req: Request, res: Response): Promise<void> => {
  try {
    const institute = await prisma.institute.findUnique({
      where: { slug: String(req.params.slug) },
      include: {
        owner: { select: { id: true, name: true, avatar_url: true } },
        courses: {
          where: { is_published: true },
          include: {
            teacher: { select: { id: true, name: true, avatar_url: true } },
            _count: { select: { enrollments: true } },
          },
          orderBy: { created_at: "desc" },
        },
        _count: { select: { courses: true } },
      },
    });

    if (!institute) {
      res.status(404).json({ error: "Institute not found", code: "NOT_FOUND" });
      return;
    }

    // Get teachers of this institute
    const teachers = await prisma.user.findMany({
      where: { tenant_id: institute.id, role: "teacher" },
      select: { id: true, name: true, avatar_url: true, phone: true },
    });

    // Get student count
    const studentCount = await prisma.enrollment.count({
      where: { tenant_id: institute.id },
    });

    res.json({ institute, teachers, studentCount });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

// GET /api/marketplace/filters — Get available cities, states, subjects
router.get("/filters", async (_req: Request, res: Response): Promise<void> => {
  try {
    const institutes = await prisma.institute.findMany({
      where: { is_active: true },
      select: { city: true, state: true, subjects: true },
    });

    const cities   = [...new Set(institutes.map((i: any) => i.city).filter(Boolean))].sort();
const states   = [...new Set(institutes.map((i: any) => i.state).filter(Boolean))].sort();
const subjects = [...new Set(institutes.flatMap((i: any) => i.subjects))].sort();

    res.json({ cities, states, subjects });
  } catch (err) {
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

// GET /api/marketplace/courses — Browse all published courses
router.get("/courses", async (req: Request, res: Response): Promise<void> => {
  try {
    const { search, category, language, is_free, min_price, max_price, page = "1", limit = "12" } = req.query;

    const where: any = { is_published: true };

    if (search) {
      where.OR = [
        { title:       { contains: search as string, mode: "insensitive" } },
        { description: { contains: search as string, mode: "insensitive" } },
      ];
    }
    if (category) where.category = category;
    if (language) where.language = language;
    if (is_free === "true") where.is_free = true;
    if (min_price) where.price = { ...where.price, gte: parseFloat(min_price as string) };
    if (max_price) where.price = { ...where.price, lte: parseFloat(max_price as string) };

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const [courses, total] = await Promise.all([
      prisma.course.findMany({
        where,
        include: {
          teacher:   { select: { id: true, name: true, avatar_url: true } },
          institute: { select: { id: true, name: true, slug: true, city: true, logo_url: true } },
          _count:    { select: { enrollments: true } },
        },
        orderBy: { created_at: "desc" },
        skip,
        take: parseInt(limit as string),
      }),
      prisma.course.count({ where }),
    ]);

    res.json({ courses, total });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

export default router;