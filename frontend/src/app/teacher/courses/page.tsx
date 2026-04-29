"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

export default function TeacherCoursesPage() {
  const router = useRouter();
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/api/courses").then(r => setCourses(r.data.courses || [])).catch(console.error).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 26, fontWeight: 800, color: "#1e3a5f" }}>My Courses</h2>
        <p style={{ fontSize: 14, color: "#64748b", marginTop: 4 }}>{courses.length} courses assigned to you</p>
      </div>

      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: 60 }}>
          <div style={{ width: 36, height: 36, border: "3px solid #bfdbfe", borderTop: "3px solid #3b82f6", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      ) : courses.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 0", background: "#fff", borderRadius: 20, border: "1px solid #e2e8f0" }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>📚</div>
          <h3 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", marginBottom: 8 }}>No courses yet</h3>
          <p style={{ fontSize: 14, color: "#94a3b8" }}>Your institute admin will assign courses to you</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 20 }}>
          {courses.map((c: any) => (
            <div key={c.id} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.04)", transition: "all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 12px 32px rgba(59,130,246,0.12)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)"; }}
            >
              <div style={{ height: 130, background: "linear-gradient(135deg,#3b82f6,#1d4ed8)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, position: "relative" }}>
                📚
                <span style={{ position: "absolute", top: 12, right: 12, fontSize: 11, fontWeight: 700, padding: "4px 10px", borderRadius: 999, background: c.is_published ? "rgba(16,185,129,0.9)" : "rgba(245,158,11,0.9)", color: "#fff" }}>
                  {c.is_published ? "● Live" : "● Draft"}
                </span>
              </div>
              <div style={{ padding: 20 }}>
                <h4 style={{ fontSize: 15, fontWeight: 700, color: "#1e293b", marginBottom: 6 }}>{c.title}</h4>
                <p style={{ fontSize: 13, color: "#94a3b8", marginBottom: 14, lineHeight: 1.5, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{c.description}</p>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                  <div style={{ display: "flex", gap: 8 }}>
                    <span style={{ fontSize: 12, background: "#eff6ff", color: "#3b82f6", padding: "3px 10px", borderRadius: 999, fontWeight: 600 }}>{c.language}</span>
                    <span style={{ fontSize: 12, background: "#f1f5f9", color: "#64748b", padding: "3px 10px", borderRadius: 999, fontWeight: 600 }}>{c.category}</span>
                  </div>
                  <span style={{ fontSize: 13, color: "#94a3b8" }}>{c._count?.enrollments || 0} students</span>
                </div>
                <button onClick={() => router.push(`/dashboard/courses/${c.id}/edit`)}
                  style={{ width: "100%", padding: "10px 0", borderRadius: 10, border: "1px solid #bfdbfe", background: "#eff6ff", color: "#3b82f6", fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all 0.2s" }}
                  onMouseEnter={e => { e.currentTarget.style.background = "#3b82f6"; e.currentTarget.style.color = "#fff"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "#eff6ff"; e.currentTarget.style.color = "#3b82f6"; }}
                >
                  Manage Course →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}