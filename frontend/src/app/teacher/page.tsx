"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { getUser } from "@/lib/auth";

export default function TeacherDashboard() {
  const router = useRouter();
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const user = getUser();

  useEffect(() => {
    api.get("/api/courses").then(r => setCourses(r.data.courses || [])).catch(console.error).finally(() => setLoading(false));
  }, []);

  const stats = [
    { label: "My Courses",      value: courses.length,                          icon: "📚", color: "#3b82f6", bg: "#eff6ff", border: "#bfdbfe" },
    { label: "Live Courses",    value: courses.filter(c => c.is_published).length, icon: "🟢", color: "#10b981", bg: "#ecfdf5", border: "#a7f3d0" },
    { label: "Total Students",  value: courses.reduce((a, c) => a + (c._count?.enrollments || 0), 0), icon: "👥", color: "#8b5cf6", bg: "#f5f3ff", border: "#ddd6fe" },
    { label: "Pending Doubts",  value: 0, icon: "💬", color: "#f59e0b", bg: "#fffbeb", border: "#fde68a" },
  ];

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 26, fontWeight: 800, color: "#1e3a5f", marginBottom: 6 }}>
          Hello, {user?.name?.split(" ")[0]}! 👋
        </h2>
        <p style={{ fontSize: 14, color: "#64748b" }}>Here's your teaching overview.</p>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 16, marginBottom: 32 }}>
        {stats.map((s, i) => (
          <div key={i} style={{ background: "#fff", border: `1px solid ${s.border}`, borderRadius: 16, padding: 20, display: "flex", alignItems: "center", gap: 14, boxShadow: "0 2px 6px rgba(0,0,0,0.04)" }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: s.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>{s.icon}</div>
            <div>
              <div style={{ fontSize: 26, fontWeight: 800, color: s.color, letterSpacing: "-1px", lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: 12, color: "#64748b", marginTop: 3, fontWeight: 500 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Courses */}
      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, padding: 28, boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
          <h3 style={{ fontSize: 17, fontWeight: 700, color: "#1e293b" }}>My Courses</h3>
          <button onClick={() => router.push("/teacher/courses")} style={{ fontSize: 13, color: "#3b82f6", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>View all →</button>
        </div>

        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: 40 }}>
            <div style={{ width: 32, height: 32, border: "3px solid #bfdbfe", borderTop: "3px solid #3b82f6", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          </div>
        ) : courses.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📚</div>
            <p style={{ fontSize: 15, color: "#94a3b8", fontWeight: 600 }}>No courses assigned yet</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 16 }}>
            {courses.slice(0, 6).map((c: any) => (
              <div key={c.id} style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 14, padding: 18, transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "#bfdbfe"; e.currentTarget.style.background = "#eff6ff"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "#e2e8f0"; e.currentTarget.style.background = "#f8fafc"; }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#3b82f6,#1d4ed8)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, color: "#fff", fontWeight: 700 }}>
                    {c.title?.[0]}
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 999, background: c.is_published ? "#dcfce7" : "#fef9c3", color: c.is_published ? "#16a34a" : "#ca8a04" }}>
                    {c.is_published ? "Live" : "Draft"}
                  </span>
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#1e293b", marginBottom: 4, lineHeight: 1.3 }}>{c.title}</div>
                <div style={{ fontSize: 12, color: "#94a3b8" }}>{c._count?.enrollments || 0} students enrolled</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}