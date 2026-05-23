import { Router, Response } from "express";
import { prisma } from "../lib/prisma";
import { PaymentStatus } from "@prisma/client";
import { authenticate, requireRole, AuthRequest } from "../middleware/auth";
import crypto from "crypto";
import { validate } from "../lib/validate";
import { createOrderSchema, verifyPaymentSchema } from "../lib/schemas";

const router = Router();

// GET /api/payments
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

// POST /api/payments/create-order
router.post("/create-order", authenticate, requireRole("student"),
  validate(createOrderSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { course_id } = req.body;

      const course = await prisma.course.findUnique({ where: { id: String(course_id) } });
      if (!course) {
        res.status(404).json({ error: "Course not found", code: "NOT_FOUND" });
        return;
      }
      if (course.is_free) {
        res.status(400).json({ error: "Course is free", code: "FREE_COURSE" });
        return;
      }

      const existing = await prisma.enrollment.findUnique({
        where: { student_id_course_id: { student_id: req.user!.id, course_id: String(course_id) } },
      });
      if (existing) {
        res.status(409).json({ error: "Already enrolled", code: "ALREADY_ENROLLED" });
        return;
      }

      const amount        = Number(course.price);
      const platformFee   = amount * 0.05;
      const institutePayout = amount * 0.95;

      const payment = await prisma.payment.create({
        data: {
          student_id:        req.user!.id,
          course_id:         String(course_id),
          tenant_id:         course.tenant_id,
          amount,
          currency:          "INR",
          status:            PaymentStatus.created,
          platform_fee:      platformFee,
          institute_payout:  institutePayout,
          razorpay_order_id: `order_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        },
      });

      res.json({
        orderId:     payment.razorpay_order_id,
        amount:      Math.round(amount * 100), // paise for Razorpay
        currency:    "INR",
        keyId:       process.env.RAZORPAY_KEY_ID || "rzp_test_placeholder",
        courseTitle: course.title,
        paymentId:   payment.id,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
    }
  }
);

// POST /api/payments/verify
router.post("/verify", authenticate, requireRole("student"),
  validate(verifyPaymentSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

      const payment = await prisma.payment.findFirst({
        where: { razorpay_order_id },
        include: { course: true },
      });

      if (!payment) {
        res.status(404).json({ error: "Payment not found", code: "NOT_FOUND" });
        return;
      }

      // Verify Razorpay signature
      const secret = process.env.RAZORPAY_KEY_SECRET || "";
      if (secret && secret !== "your_razorpay_secret_here") {
        const body     = razorpay_order_id + "|" + razorpay_payment_id;
        const expected = crypto.createHmac("sha256", secret).update(body).digest("hex");
        if (expected !== razorpay_signature) {
          res.status(400).json({ error: "Invalid payment signature", code: "INVALID_SIGNATURE" });
          return;
        }
      }

      // Mark payment as paid
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status:              PaymentStatus.paid,
          razorpay_payment_id,
          razorpay_signature:  razorpay_signature || null,
        },
      });

      // Enroll student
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