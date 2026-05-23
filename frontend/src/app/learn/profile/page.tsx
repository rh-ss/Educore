"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { getUser, clearAuth } from "@/lib/auth";

export default function ProfilePage() {
  const router = useRouter();
  const user   = getUser();
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading]         = useState(true);

  useEffect(() => {
    api.get("/api/enrollments/my")
      .then(r => setEnrollments(r.data.enrollments || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const downloadCertificate = (courseName: string) => {
    // Generate certificate as HTML and print
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Certificate - ${courseName}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700;800&display=swap');
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Inter', sans-serif; background: #fff; display: flex; align-items: center; justify-content: center; min-height: 100vh; }
          .cert { width: 900px; padding: 60px; border: 8px solid #6366f1; border-radius: 24px; text-align: center; position: relative; }
          .cert::before { content: ''; position: absolute; inset: 12px; border: 2px solid #c7d2fe; border-radius: 16px; pointer-events: none; }
          .logo { font-size: 32px; font-weight: 800; color: #6366f1; margin-bottom: 8px; }
          .subtitle { font-size: 16px; color: #94a3b8; margin-bottom: 48px; letter-spacing: 3px; text-transform: uppercase; }
          .congrats { font-size: 18px; color: #64748b; margin-bottom: 16px; }
          .name { font-size: 52px; font-weight: 800; color: #1e293b; margin-bottom: 16px; border-bottom: 3px solid #6366f1; padding-bottom: 16px; display: inline-block; }
          .completed { font-size: 18px; color: #64748b; margin-bottom: 12px; margin-top: 24px; }
          .course { font-size: 32px; font-weight: 700; color: #6366f1; margin-bottom: 48px; }
          .date { font-size: 16px; color: #94a3b8; margin-top: 48px; }
          .seal { width: 100px; height: 100px; border-radius: 50%; background: linear-gradient(135deg, #6366f1, #8b5cf6); display: flex; align-items: center; justify-content: center; margin: 32px auto 0; font-size: 40px; }
        </style>
      </head>
      <body>
        <div class="cert">
          <div class="logo">⚡ EduCore</div>
          <div class="subtitle">Certificate of Completion</div>
          <div class="congrats">This is to certify that</div>
          <div class="name">${user?.name || "Student"}</div>
          <div class="completed">has successfully completed the course</div>
          <div class="course">${courseName}</div>
          <div class="seal">🎓</div>
          <div class="date">Issued on ${new Date().toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}</div>
        </div>
        <script>window.onload = () => window.print();</script>
      </body>
      </html>
    `);
    w.document.close();
  };

  return (
    <div style={{ maxWidth: 800, margin: "0 auto" }}>
      {/* Profile card */}
      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 24, padding: 36, boxShadow: "0 4px 16px rgba(0,0,0,0.06)", marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24, marginBottom: 32 }}>
          <div style={{ width: 80, height: 80, borderRadius: "50%", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 800, color: "#fff", flexShrink: 0 }}>
            {user?.avatar_url
              ? <img src={user.avatar_url} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} alt="" />
              : user?.name?.[0]?.toUpperCase()
            }
          </div>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 800, color: "#1e293b", marginBottom: 4 }}>{user?.name}</h2>
            <p style={{ fontSize: 14, color: "#64748b", marginBottom: 8 }}>{user?.email}</p>
            <span style={{ fontSize: 12, fontWeight: 700, padding: "4px 12px", borderRadius: 999, background: "#ecfdf5", color: "#10b981", border: "1px solid #a7f3d0" }}>
              🎓 Student
            </span>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, paddingTop: 24, borderTop: "1px solid #f1f5f9" }}>
          {[
            { label: "Courses Enrolled", value: enrollments.length, icon: "📚", color: "#6366f1" },
            { label: "Completed",        value: enrollments.filter(e => Number(e.progress_percent) === 100).length, icon: "✅", color: "#10b981" },
            { label: "In Progress",      value: enrollments.filter(e => Number(e.progress_percent) > 0 && Number(e.progress_percent) < 100).length, icon: "⏳", color: "#f59e0b" },
          ].map((s, i) => (
            <div key={i} style={{ textAlign: "center", padding: 16, background: "#f8fafc", borderRadius: 14 }}>
              <div style={{ fontSize: 28, marginBottom: 4 }}>{s.icon}</div>
              <div style={{ fontSize: 28, fontWeight: 800, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 12, color: "#64748b", fontWeight: 500 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Enrolled Courses */}
      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 24, padding: 28, boxShadow: "0 4px 16px rgba(0,0,0,0.06)", marginBottom: 24 }}>
        <h3 style={{ fontSize: 18, fontWeight: 700, color: "#1e293b", marginBottom: 24 }}>My Courses</h3>

        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: 40 }}>
            <div style={{ width: 32, height: 32, border: "3px solid #e0e7ff", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          </div>
        ) : enrollments.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📚</div>
            <p style={{ fontSize: 15, color: "#94a3b8", fontWeight: 600 }}>No courses enrolled yet</p>
            <button onClick={() => router.push("/learn/courses")}
              style={{ marginTop: 16, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", color: "#fff", padding: "10px 24px", borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
              Browse Courses →
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {enrollments.map((e: any) => {
              const pct = Number(e.progress_percent || 0);
              const done = pct === 100;
              return (
                <div key={e.id} style={{ border: "1px solid #f1f5f9", borderRadius: 16, padding: 20, display: "flex", alignItems: "center", gap: 16, transition: "all 0.2s" }}
                  onMouseEnter={el => (el.currentTarget.style.borderColor = "#c7d2fe")}
                  onMouseLeave={el => (el.currentTarget.style.borderColor = "#f1f5f9")}
                >
                  <div style={{ width: 48, height: 48, borderRadius: 12, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>
                    📚
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: "#1e293b", marginBottom: 8 }}>
                      {e.course?.title || "Course"}
                    </div>
                    {/* Progress bar */}
                    <div style={{ height: 6, background: "#f1f5f9", borderRadius: 3, overflow: "hidden", marginBottom: 4 }}>
                      <div style={{ height: "100%", background: done ? "#10b981" : "linear-gradient(90deg,#6366f1,#8b5cf6)", borderRadius: 3, width: `${pct}%`, transition: "width 0.5s" }} />
                    </div>
                    <div style={{ fontSize: 12, color: "#94a3b8" }}>{pct}% complete</div>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                    <button onClick={() => router.push(`/learn/courses/${e.course_id}/watch`)}
                      style={{ padding: "8px 16px", borderRadius: 9, border: "1px solid #c7d2fe", background: "#eef2ff", color: "#6366f1", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
                      {pct === 0 ? "Start" : done ? "Revisit" : "Continue"} →
                    </button>
                    {done && (
                      <button onClick={() => downloadCertificate(e.course?.title || "Course")}
                        style={{ padding: "8px 16px", borderRadius: 9, border: "none", background: "linear-gradient(135deg,#10b981,#059669)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
                        🎓 Certificate
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Account actions */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <button onClick={() => router.push("/learn/courses")}
          style={{ background: "#eef2ff", border: "1px solid #c7d2fe", borderRadius: 14, padding: "16px 0", fontSize: 14, fontWeight: 700, color: "#6366f1", cursor: "pointer" }}>
          📚 Browse More Courses
        </button>
        <button
          onClick={() => { clearAuth(); router.push("/login"); }}
          style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 14, padding: "16px 0", fontSize: 14, fontWeight: 700, color: "#ef4444", cursor: "pointer" }}>
          🚪 Logout
        </button>
      </div>
    </div>
  );
}