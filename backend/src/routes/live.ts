import { Router, Response } from "express";
import { prisma } from "../lib/prisma";
import { authenticate, requireRole, AuthRequest } from "../middleware/auth";

const router = Router();

// GET /api/live
router.get("/", authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenant_id;
    const where: any = tenantId ? { tenant_id: tenantId } : {};

    const classes = await prisma.lesson.findMany({
      where: { ...where, type: "live_class" },
      include: {
        module: {
          include: {
            course: { select: { id: true, title: true } },
          },
        },
      },
      orderBy: { created_at: "desc" },
    });

    // Shape the response
    const shaped = classes.map((c: any) => ({
      id:            c.id,
      title:         c.title,
      course:        c.module?.course || null,
      scheduled_at:  c.created_at,
      duration_minutes: 60,
      status:        "scheduled",
      stream_key:    process.env.BUNNY_STREAM_KEY || "get-from-bunny-dashboard",
      playback_url:  c.video_url || null,
      recording_url: null,
      description:   null,
    }));

    res.json({ classes: shaped });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

// POST /api/live
router.post("/", authenticate,
  requireRole("institute_admin", "teacher", "super_admin"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { title, course_id, scheduled_at, duration_minutes, description } = req.body;
      const tenantId = req.user!.tenant_id;

      if (!title || !scheduled_at) {
        res.status(400).json({ error: "Title and scheduled time required", code: "MISSING_FIELDS" });
        return;
      }
      if (!tenantId) {
        res.status(400).json({ error: "No institute found", code: "NO_TENANT" });
        return;
      }

      // Get or create a default module for this course
      let moduleId: string;
      if (course_id) {
        const existingModule = await prisma.module.findFirst({
          where: { course_id: String(course_id), tenant_id: tenantId },
          orderBy: { order_index: "asc" },
        });
        if (existingModule) {
          moduleId = existingModule.id;
        } else {
          const newModule = await prisma.module.create({
            data: {
              title:       "Live Classes",
              order_index: 999,
              course_id:   String(course_id),
              tenant_id:   tenantId,
            },
          });
          moduleId = newModule.id;
        }
      } else {
        // Need a course to attach to — find first course
        const firstCourse = await prisma.course.findFirst({ where: { tenant_id: tenantId } });
        if (!firstCourse) {
          res.status(400).json({ error: "Please create a course first", code: "NO_COURSE" });
          return;
        }
        const mod = await prisma.module.create({
          data: {
            title:       "Live Classes",
            order_index: 999,
            course_id:   firstCourse.id,
            tenant_id:   tenantId,
          },
        });
        moduleId = mod.id;
      }

      const lesson = await prisma.lesson.create({
        data: {
          title,
          type:            "live_class",
          module_id:       moduleId,
          tenant_id:       tenantId,
          order_index:     999,
          video_url:       null,
          duration_seconds: parseInt(duration_minutes || "60") * 60,
        },
      });

      const liveClass = {
        id:               lesson.id,
        title:            lesson.title,
        scheduled_at:     scheduled_at,
        duration_minutes: parseInt(duration_minutes || "60"),
        status:           "scheduled",
        stream_key:       process.env.BUNNY_STREAM_KEY || "configure-in-bunny-dashboard",
        rtmp_url:         "rtmp://live.bunnycdn.com/live",
        description:      description || null,
        playback_url:     null,
        recording_url:    null,
      };

      res.status(201).json({ class: liveClass });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

// GET /api/live/:id
router.get("/:id", authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);
    const lesson = await prisma.lesson.findUnique({
      where: { id },
      include: {
        module: { include: { course: { select: { id: true, title: true } } } },
      },
    });

    if (!lesson) {
      res.status(404).json({ error: "Live class not found", code: "NOT_FOUND" });
      return;
    }

    res.json({
      class: {
        id:               lesson.id,
        title:            lesson.title,
        scheduled_at:     lesson.created_at,
        duration_minutes: lesson.duration_seconds ? lesson.duration_seconds / 60 : 60,
        status:           lesson.video_url ? "live" : "scheduled",
        playback_url:     lesson.video_url || null,
        recording_url:    null,
        course:           lesson.module?.course || null,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

export default router;