"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import api from "@/lib/api";
import { getUser } from "@/lib/auth";

export default function CourseDetailPage() {
  const params   = useParams();
  const courseId = String(params.id);   // ← courseId naam do
  const router   = useRouter();
  const [course, setCourse]     = useState<any>(null);
  const [loading, setLoading]   = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [enrolled, setEnrolled]   = useState(false);
  const user = getUser();

  useEffect(() => {
    api.get(`/api/courses/${courseId}`)    // ← courseId
      .then(r => setCourse(r.data.course))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [courseId]);

  const handleEnroll = async () => {
    if (!course) return;
    setEnrolling(true);
    try {
      if (course.is_free) {
        await api.post(`/api/courses/${courseId}/enroll`);
        setEnrolled(true);
        setTimeout(() => router.push(`/learn/courses/${courseId}/watch`), 1000);
      } else {
        // Razorpay payment flow
        const orderRes = await api.post("/api/payments/create-order", { course_id: courseId });
        const { orderId, amount, currency, keyId } = orderRes.data;

        const options = {
          key: keyId,
          amount,
          currency,
          name: "EduCore",
          description: course.title,
          order_id: orderId,
          handler: async (response: any) => {
            await api.post("/api/payments/verify", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            setEnrolled(true);
            router.push(`/learn/courses/${courseId}/watch`);
          },
          prefill: { name: user?.name, email: user?.email },
          theme: { color: "#6366f1" },
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      }
    } catch (err: any) {
      alert(err.response?.data?.error || "Enrollment failed");
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return (
    <div style={{ display: "flex", justifyContent: "center", padding: 80 }}>
      <div style={{ width: 40, height: 40, border: "3px solid #e0e7ff", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if (!course) return (
    <div style={{ textAlign: "center", padding: 80 }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>😕</div>
      <h3 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b" }}>Course not found</h3>
    </div>
  );

  return (
    <div>
      {/* Back button */}
      <button onClick={() => router.back()}
        style={{ background: "none", border: "none", color: "#6366f1", fontSize: 14, fontWeight: 600, cursor: "pointer", marginBottom: 24, display: "flex", alignItems: "center", gap: 6 }}>
        ← Back to Courses
      </button>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 32, alignItems: "start" }}>

        {/* Left — Course info */}
        <div>
          {/* Hero */}
          <div style={{ height: 280, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 80, marginBottom: 28 }}>
            📚
          </div>

          {/* Title + meta */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
              <span style={{ fontSize: 12, background: "#eef2ff", color: "#6366f1", padding: "4px 12px", borderRadius: 999, fontWeight: 700 }}>{course.language}</span>
              <span style={{ fontSize: 12, background: "#f1f5f9", color: "#64748b", padding: "4px 12px", borderRadius: 999, fontWeight: 600 }}>{course.category}</span>
            </div>
            <h1 style={{ fontSize: 28, fontWeight: 800, color: "#1e293b", lineHeight: 1.2, marginBottom: 12, letterSpacing: "-0.5px" }}>{course.title}</h1>
            <p style={{ fontSize: 15, color: "#64748b", lineHeight: 1.7 }}>{course.description}</p>
          </div>

          {/* Teacher info */}
          {course.teacher && (
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 20px", background: "#f8fafc", borderRadius: 16, border: "1px solid #e2e8f0", marginBottom: 28 }}>
              <div style={{ width: 44, height: 44, borderRadius: "50%", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 800, color: "#fff", flexShrink: 0 }}>
                {course.teacher.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#1e293b" }}>{course.teacher.name}</div>
                <div style={{ fontSize: 12, color: "#94a3b8" }}>Course Instructor</div>
              </div>
            </div>
          )}

          {/* Curriculum */}
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: "#1e293b", marginBottom: 16 }}>Course Curriculum</h2>
            {course.modules?.length === 0 ? (
              <div style={{ padding: "32px 0", textAlign: "center", background: "#f8fafc", borderRadius: 16, border: "1px solid #e2e8f0" }}>
                <p style={{ fontSize: 14, color: "#94a3b8" }}>Curriculum will be added soon</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {course.modules?.map((mod: any, mi: number) => (
                  <div key={mod.id} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, overflow: "hidden" }}>
                    <div style={{ padding: "16px 20px", background: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{ width: 28, height: 28, borderRadius: 8, background: "#eef2ff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, color: "#6366f1" }}>
                          {mi + 1}
                        </div>
                        <span style={{ fontSize: 15, fontWeight: 700, color: "#1e293b" }}>{mod.title}</span>
                      </div>
                      <span style={{ fontSize: 12, color: "#94a3b8" }}>{mod.lessons?.length || 0} lessons</span>
                    </div>
                    {mod.lessons?.map((lesson: any) => (
                      <div key={lesson.id} style={{ padding: "12px 20px", borderTop: "1px solid #f1f5f9", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <span style={{ fontSize: 16 }}>
                            {lesson.type === "video" ? "🎥" : lesson.type === "pdf" ? "📄" : lesson.type === "quiz" ? "📝" : "📡"}
                          </span>
                          <span style={{ fontSize: 14, color: "#374151" }}>{lesson.title}</span>
                          {lesson.is_free_preview && (
                            <span style={{ fontSize: 11, background: "#dcfce7", color: "#16a34a", padding: "2px 8px", borderRadius: 999, fontWeight: 700 }}>Free</span>
                          )}
                        </div>
                        <span style={{ fontSize: 12, color: "#94a3b8" }}>
                          {lesson.duration_seconds ? `${Math.floor(lesson.duration_seconds / 60)} min` : ""}
                        </span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right — Enroll card (sticky) */}
        <div style={{ position: "sticky", top: 100 }}>
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 24, padding: 28, boxShadow: "0 8px 32px rgba(0,0,0,0.08)" }}>

            {/* Price */}
            <div style={{ marginBottom: 24, textAlign: "center" }}>
              <div style={{ fontSize: 40, fontWeight: 800, color: course.is_free ? "#10b981" : "#1e293b", letterSpacing: "-2px" }}>
                {course.is_free ? "Free" : `₹${course.price}`}
              </div>
              {!course.is_free && (
                <div style={{ fontSize: 13, color: "#94a3b8", marginTop: 4 }}>One-time payment · Lifetime access</div>
              )}
            </div>

            {/* Enroll button */}
            {enrolled ? (
              <div style={{ textAlign: "center", padding: "16px 0" }}>
                <div style={{ fontSize: 40, marginBottom: 10 }}>🎉</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#10b981" }}>Successfully Enrolled!</div>
                <div style={{ fontSize: 13, color: "#94a3b8", marginTop: 4 }}>Redirecting to course...</div>
              </div>
            ) : (
              <button onClick={handleEnroll} disabled={enrolling}
                style={{ width: "100%", padding: "15px 0", borderRadius: 14, border: "none", background: enrolling ? "rgba(99,102,241,0.5)" : "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", fontSize: 16, fontWeight: 800, cursor: enrolling ? "not-allowed" : "pointer", marginBottom: 16, transition: "all 0.2s", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                {enrolling ? (
                  <span style={{ width: 20, height: 20, border: "2px solid rgba(255,255,255,0.3)", borderTop: "2px solid #fff", borderRadius: "50%", display: "inline-block", animation: "spin 0.8s linear infinite" }} />
                ) : course.is_free ? "Enroll for Free →" : `Pay ₹${course.price} & Enroll →`}
                <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
              </button>
            )}

            {/* Course highlights */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 8 }}>
              {[
                { icon: "♾️", text: "Lifetime access" },
                { icon: "📱", text: "Access on mobile & web" },
                { icon: "🎓", text: "Certificate on completion" },
                { icon: "💬", text: "Doubt solving included" },
              ].map((f, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: "#374151" }}>
                  <span style={{ fontSize: 16 }}>{f.icon}</span>
                  {f.text}
                </div>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 16 }}>
            {[
              { label: "Students", value: course._count?.enrollments || 0, icon: "👥" },
              { label: "Lessons",  value: course.modules?.reduce((a: number, m: any) => a + (m.lessons?.length || 0), 0) || 0, icon: "🎥" },
            ].map((s, i) => (
              <div key={i} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, padding: "16px 0", textAlign: "center", boxShadow: "0 2px 6px rgba(0,0,0,0.04)" }}>
                <div style={{ fontSize: 22, marginBottom: 4 }}>{s.icon}</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: "#1e293b" }}>{s.value}</div>
                <div style={{ fontSize: 12, color: "#94a3b8", fontWeight: 500 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Razorpay script */}
      <script src="https://checkout.razorpay.com/v1/checkout.js" />
    </div>
  );
}