import { Router, Response } from "express";
import { prisma } from "../lib/prisma";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

// GET /api/notifications
router.get("/", authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const notifications = await prisma.notification.findMany({
      where:   { user_id: req.user!.id },
      orderBy: { created_at: "desc" },
      take:    20,
    });
    const unread = notifications.filter(n => !n.is_read).length;
    res.json({ notifications, unread });
  } catch (err) {
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

// PATCH /api/notifications/read-all
router.patch("/read-all", authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await prisma.notification.updateMany({
      where: { user_id: req.user!.id, is_read: false },
      data:  { is_read: true },
    });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

// PATCH /api/notifications/:id/read
router.patch("/:id/read", authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await prisma.notification.update({
      where: { id: String(req.params.id) },
      data:  { is_read: true },
    });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

// POST /api/notifications — Create notification (internal use)
router.post("/", authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { user_id, title, body, tenant_id } = req.body;
    const notification = await prisma.notification.create({
      data: {
        user_id:   user_id   || req.user!.id,
        tenant_id: tenant_id || req.user!.tenant_id || "",
        title,
        body,
      },
    });
    res.status(201).json({ notification });
  } catch (err) {
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

export default router;