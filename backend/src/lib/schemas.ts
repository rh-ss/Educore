import { z } from "zod";

// ─── Auth ────────────────────────────────────────────
export const registerSchema = z.object({
  name:     z.string().min(2, "Name must be at least 2 chars").max(100).trim(),
  email:    z.string().email("Invalid email").max(254).toLowerCase().trim(),
  password: z.string().min(8, "Password must be at least 8 chars").max(100),
  role:     z.enum(["institute_admin", "student"]).optional().default("student"),
});

export const loginSchema = z.object({
  email:    z.string().email("Invalid email").toLowerCase().trim(),
  password: z.string().min(1, "Password required"),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password required"),
  newPassword:     z.string().min(8, "New password must be at least 8 chars"),
});

// ─── Institute ───────────────────────────────────────
export const createInstituteSchema = z.object({
  name:          z.string().min(2).max(200).trim(),
  slug:          z.string().min(2).max(100).regex(/^[a-z0-9-]+$/, "Slug can only have lowercase letters, numbers and hyphens").trim(),
  primary_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Invalid color").optional(),
  logo_url:      z.string().url("Invalid URL").optional().nullable(),
});

export const updateInstituteSchema = z.object({
  name:             z.string().min(2).max(200).trim().optional(),
  description:      z.string().max(2000).trim().optional(),
  city:             z.string().max(100).trim().optional(),
  state:            z.string().max(100).trim().optional(),
  phone:            z.string().max(20).trim().optional(),
  website:          z.string().url().optional().nullable(),
  established_year: z.number().int().min(1900).max(new Date().getFullYear()).optional(),
  banner_url:       z.string().url().optional().nullable(),
  logo_url:         z.string().url().optional().nullable(),
  primary_color:    z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  subjects:         z.array(z.string()).optional(),
});

// ─── Course ──────────────────────────────────────────
export const createCourseSchema = z.object({
  title:         z.string().min(3, "Title must be at least 3 chars").max(200).trim(),
  description:   z.string().min(10, "Description must be at least 10 chars").max(5000).trim(),
  category:      z.string().min(1).max(100).trim(),
  language:      z.string().max(50).optional().default("Hindi"),
  price:         z.number().min(0).max(100000).optional().default(0),
  is_free:       z.boolean().optional().default(false),
  thumbnail_url: z.string().url().optional().nullable(),
});

export const createModuleSchema = z.object({
  title:       z.string().min(1).max(200).trim(),
  order_index: z.number().int().min(0).optional().default(0),
});

export const createLessonSchema = z.object({
  title:            z.string().min(1).max(200).trim(),
  type:             z.enum(["video", "pdf", "live_class", "quiz"]),
  video_url:        z.string().max(500).optional().nullable(),
  duration_seconds: z.number().int().min(0).optional().nullable(),
  order_index:      z.number().int().min(0).optional().default(0),
  is_free_preview:  z.boolean().optional().default(false),
});

// ─── Test ────────────────────────────────────────────
export const createTestSchema = z.object({
  title:            z.string().min(3).max(200).trim(),
  duration_minutes: z.number().int().min(1).max(480),
  total_marks:      z.number().int().min(1).max(1000),
  passing_marks:    z.number().int().min(0).max(1000),
  course_id:        z.string().uuid().optional().nullable(),
});

export const createQuestionSchema = z.object({
  question_text:  z.string().min(5, "Question too short").max(2000).trim(),
  option_a:       z.string().min(1).max(500).trim(),
  option_b:       z.string().min(1).max(500).trim(),
  option_c:       z.string().min(1).max(500).trim(),
  option_d:       z.string().min(1).max(500).trim(),
  correct_option: z.enum(["a", "b", "c", "d"]),
  marks:          z.number().int().min(1).max(100).optional().default(4),
  negative_marks: z.number().min(0).max(10).optional().default(1),
  explanation:    z.string().max(2000).trim().optional().nullable(),
});

// ─── Payment ─────────────────────────────────────────
export const createOrderSchema = z.object({
  course_id: z.string().uuid("Invalid course ID"),
});

export const verifyPaymentSchema = z.object({
  razorpay_order_id:   z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature:  z.string().min(1),
});

// ─── Doubt ───────────────────────────────────────────
export const createDoubtSchema = z.object({
  course_id: z.string().uuid("Invalid course ID"),
  message:   z.string().min(5, "Message too short").max(2000).trim(),
});

export const replyDoubtSchema = z.object({
  reply: z.string().min(1, "Reply required").max(2000).trim(),
});

// ─── Review ──────────────────────────────────────────
export const createReviewSchema = z.object({
  rating:  z.number().int().min(1).max(5),
  comment: z.string().max(2000).trim().optional().nullable(),
});

// ─── User ────────────────────────────────────────────
export const inviteTeacherSchema = z.object({
  name:     z.string().min(2).max(100).trim(),
  email:    z.string().email().toLowerCase().trim(),
  password: z.string().min(8).max(100),
});

export const updateUserSchema = z.object({
  name:       z.string().min(2).max(100).trim().optional(),
  phone:      z.string().max(20).trim().optional().nullable(),
  avatar_url: z.string().url().optional().nullable(),
});

// ─── Live ────────────────────────────────────────────
export const createLiveSchema = z.object({
  title:            z.string().min(3).max(200).trim(),
  course_id:        z.string().uuid().optional().nullable(),
  scheduled_at:     z.string().min(1, "Scheduled time required"),
  duration_minutes: z.number().int().min(1).max(480).optional().default(60),
  description:      z.string().max(2000).trim().optional().nullable(),
});