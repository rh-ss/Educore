"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { getUser } from "@/lib/auth";

const statCards = [
  { label: "Enrolled Students", key: "students",  icon: "👥", color: "#6366f1", light: "#eef2ff", border: "#c7d2fe" },
  { label: "Active Courses",    key: "courses",   icon: "📚", color: "#10b981", light: "#ecfdf5", border: "#a7f3d0" },
  { label: "Revenue (₹)",       key: "revenue",   icon: "₹",  color: "#f59e0b", light: "#fffbeb", border: "#fde68a" },
  { label: "Pending Doubts",    key: "doubts",    icon: "💬", color: "#8b5cf6", light: "#f5f3ff", border: "#ddd6fe" },
];

export default function InstituteDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState({ students: 0, courses: 0, revenue: "0", doubts: 0 });
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const user = getUser();

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get("/api/courses");
        const c = res.data.courses || [];
        setCourses(c.slice(0, 5));
        setStats(s => ({ ...s, courses: c.length }));
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 400 }}>
      <div style={{ width: 36, height: 36, border: "3px solid #e0e7ff", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div>
      {/* Welcome */}
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 28, fontWeight: 800, color: "#1e293b", letterSpacing: "-0.5px", marginBottom: 6 }}>
          Welcome back, {user?.name?.split(" ")[0]}! 👋
        </h2>
        <p style={{ fontSize: 15, color: "#64748b" }}>Here's your institute overview for today.</p>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 20, marginBottom: 36 }}>
        {statCards.map((s, i) => (
          <div key={i} style={{ background: "#fff", border: `1px solid ${s.border}`, borderRadius: 18, padding: 22, display: "flex", alignItems: "center", gap: 16, boxShadow: "0 2px 8px rgba(0,0,0,0.04)", transition: "transform 0.2s, box-shadow 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.08)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)"; }}
          >
            <div style={{ width: 50, height: 50, borderRadius: 14, background: s.light, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0, border: `1px solid ${s.border}` }}>
              {s.icon}
            </div>
            <div>
              <div style={{ fontSize: 30, fontWeight: 800, color: s.color, letterSpacing: "-1px", lineHeight: 1 }}>
                {s.key === "revenue" ? `₹${stats[s.key as keyof typeof stats]}` : stats[s.key as keyof typeof stats]}
              </div>
              <div style={{ fontSize: 13, color: "#64748b", marginTop: 4, fontWeight: 500 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {/* Recent Courses */}
        <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, padding: 28, boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
            <h3 style={{ fontSize: 17, fontWeight: 700, color: "#1e293b" }}>My Courses</h3>
            <button onClick={() => router.push("/dashboard/courses")}
              style={{ fontSize: 13, color: "#6366f1", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>
              View all →
            </button>
          </div>

          {courses.length === 0 ? (
            <div style={{ textAlign: "center", padding: "32px 0" }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>📚</div>
              <p style={{ fontSize: 14, color: "#94a3b8", fontWeight: 600 }}>No courses yet</p>
              <button onClick={() => router.push("/dashboard/courses/new")}
                style={{ marginTop: 16, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", color: "#fff", padding: "10px 20px", borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
                + Create First Course
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {courses.map((c: any) => (
                <div key={c.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", background: "#f8fafc", borderRadius: 12, border: "1px solid #f1f5f9" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 38, height: 38, borderRadius: 10, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, color: "#fff", fontWeight: 700, flexShrink: 0 }}>
                      {c.title?.[0]}
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: "#1e293b" }}>{c.title}</div>
                      <div style={{ fontSize: 12, color: "#94a3b8" }}>{c.language} · {c.category}</div>
                    </div>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: "4px 10px", borderRadius: 999, background: c.is_published ? "#ecfdf5" : "#fef9c3", color: c.is_published ? "#10b981" : "#ca8a04", border: `1px solid ${c.is_published ? "#a7f3d0" : "#fde68a"}` }}>
                    {c.is_published ? "Live" : "Draft"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, padding: 28, boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
            <h3 style={{ fontSize: 17, fontWeight: 700, color: "#1e293b", marginBottom: 20 }}>Quick Actions</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {[
                { label: "New Course",   icon: "📚", href: "/dashboard/courses/new",  color: "#6366f1", bg: "#eef2ff" },
                { label: "Add Teacher",  icon: "👨‍🏫", href: "/dashboard/teachers",     color: "#10b981", bg: "#ecfdf5" },
                { label: "Create Test",  icon: "📝", href: "/dashboard/tests",         color: "#f59e0b", bg: "#fffbeb" },
                { label: "View Revenue", icon: "₹",  href: "/dashboard/revenue",       color: "#8b5cf6", bg: "#f5f3ff" },
              ].map((a, i) => (
                <button key={i} onClick={() => router.push(a.href)}
                  style={{ background: a.bg, border: `1px solid ${a.bg}`, borderRadius: 14, padding: "16px 14px", display: "flex", alignItems: "center", gap: 10, cursor: "pointer", transition: "all 0.2s" }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(0,0,0,0.08)"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}
                >
                  <span style={{ fontSize: 20 }}>{a.icon}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: a.color }}>{a.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Platform tip */}
          <div style={{ background: "linear-gradient(135deg,#eef2ff,#f5f3ff)", border: "1px solid #c7d2fe", borderRadius: 20, padding: 24, boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
            <div style={{ fontSize: 22, marginBottom: 10 }}>💡</div>
            <h4 style={{ fontSize: 15, fontWeight: 700, color: "#3730a3", marginBottom: 6 }}>Pro Tip</h4>
            <p style={{ fontSize: 13, color: "#4338ca", lineHeight: 1.6 }}>
              Add free preview lessons to your courses to attract more students. Courses with previews get 3x more enrollments!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}