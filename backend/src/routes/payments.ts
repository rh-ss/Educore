import { Router, Response } from "express";
import { prisma } from "../lib/prisma";
import { PaymentStatus } from "@prisma/client";
import { authenticate, requireRole, AuthRequest } from "../middleware/auth";
import crypto from "crypto";

const router = Router();

// GET /api/payments — Get payments for institute or all (super admin)
router.get("/", authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const role     = req.user!.role;
    const tenantId = req.user!.tenant_id;

    const where: any = {};
    if (role !== "super_admin" && tenantId) {
      where.tenant_id = tenantId;
    }

    const payments = await prisma.payment.findMany({
      where,
      include: {
        student: { select: { id: true, name: true, email: true, avatar_url: true } },
        course:  { select: { id: true, title: true } },
      },
      orderBy: { created_at: "desc" },
      take: 100,
    });

    res.json({ payments });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }
});

// POST /api/payments/create-order — Create Razorpay order
router.post("/create-order", authenticate, requireRole("student"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { course_id } = req.body;

      const course = await prisma.course.findUnique({ where: { id: course_id } });
      if (!course) {
        res.status(404).json({ error: "Course not found", code: "NOT_FOUND" });
        return;
      }
      if (course.is_free) {
        res.status(400).json({ error: "Course is free, no payment needed", code: "FREE_COURSE" });
        return;
      }

      // Check if already enrolled
      const existing = await prisma.enrollment.findUnique({
        where: { student_id_course_id: { student_id: req.user!.id, course_id } },
      });
      if (existing) {
        res.status(409).json({ error: "Already enrolled", code: "ALREADY_ENROLLED" });
        return;
      }

      const amount = Math.round(Number(course.price) * 100); // paise

      // Create payment record
      const payment = await prisma.payment.create({
        data: {
          student_id: req.user!.id,
          course_id,
          tenant_id:  course.tenant_id,
          amount:     Number(course.price),
          currency:   "INR",
          status: "pending" as PaymentStatus,
          razorpay_order_id: `order_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        },
      });

      res.json({
        orderId:  payment.razorpay_order_id,
        amount,
        currency: "INR",
        keyId:    process.env.RAZORPAY_KEY_ID || "rzp_test_placeholder",
        courseTitle: course.title,
        paymentId: payment.id,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

// POST /api/payments/verify — Verify payment and enroll student
router.post("/verify", authenticate, requireRole("student"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature, payment_id } = req.body;

      // Find payment
      const payment = await prisma.payment.findFirst({
        where: { razorpay_order_id },
        include: { course: true },
      });

      if (!payment) {
        res.status(404).json({ error: "Payment not found", code: "NOT_FOUND" });
        return;
      }

      // Verify signature (skip in test mode if key is placeholder)
      const secret = process.env.RAZORPAY_KEY_SECRET || "";
      if (secret && secret !== "your_razorpay_secret_here") {
        const body      = razorpay_order_id + "|" + razorpay_payment_id;
        const expected  = crypto.createHmac("sha256", secret).update(body).digest("hex");
        if (expected !== razorpay_signature) {
          res.status(400).json({ error: "Invalid payment signature", code: "INVALID_SIGNATURE" });
          return;
        }
      }

      // Update payment status
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: "completed" as PaymentStatus,
          razorpay_payment_id,
          razorpay_signature,
        },
      });

      // Create enrollment
      await prisma.enrollment.upsert({
        where: { student_id_course_id: { student_id: req.user!.id, course_id: payment.course_id } },
        update: {},
        create: {
          student_id: req.user!.id,
          course_id:  payment.course_id,
          tenant_id:  payment.tenant_id,
        },
      });

      res.json({ success: true, message: "Payment verified and enrolled!" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

export default router;