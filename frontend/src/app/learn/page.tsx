"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { getUser } from "@/lib/auth";

export default function StudentHome() {
  const router = useRouter();
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const user = getUser();

  useEffect(() => {
    api.get("/api/courses").then(r => setCourses(r.data.courses || [])).catch(console.error).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero banner */}
      <div style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", borderRadius: 24, padding: "40px 48px", marginBottom: 40, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -40, right: -40, width: 200, height: 200, borderRadius: "50%", background: "rgba(255,255,255,0.08)" }} />
        <div style={{ position: "absolute", bottom: -60, right: 60, width: 150, height: 150, borderRadius: "50%", background: "rgba(255,255,255,0.06)" }} />
        <h1 style={{ fontSize: 32, fontWeight: 800, color: "#fff", marginBottom: 10, lineHeight: 1.2, position: "relative" }}>
          Welcome back, {user?.name?.split(" ")[0]}! 🎓
        </h1>
        <p style={{ fontSize: 16, color: "rgba(255,255,255,0.8)", marginBottom: 28, position: "relative" }}>
          Continue your learning journey. You're doing great!
        </p>
        <button onClick={() => router.push("/learn/courses")}
          style={{ background: "#fff", border: "none", color: "#6366f1", padding: "12px 28px", borderRadius: 12, fontSize: 14, fontWeight: 800, cursor: "pointer", position: "relative" }}>
          Browse All Courses →
        </button>
      </div>

      {/* Available Courses */}
      <div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: "#1e293b" }}>Available Courses</h2>
          <button onClick={() => router.push("/learn/courses")} style={{ fontSize: 13, color: "#6366f1", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>See all →</button>
        </div>

        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: 60 }}>
            <div style={{ width: 36, height: 36, border: "3px solid #e0e7ff", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          </div>
        ) : courses.filter(c => c.is_published).length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 0", background: "#fff", borderRadius: 20, border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>📚</div>
            <h3 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", marginBottom: 8 }}>No courses available yet</h3>
            <p style={{ fontSize: 14, color: "#94a3b8" }}>Check back soon — your institute is preparing courses for you!</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 20 }}>
            {courses.filter(c => c.is_published).map((c: any) => (
              <div key={c.id}
                onClick={() => router.push(`/learn/courses/${c.id}`)}
                style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.04)", transition: "all 0.2s", cursor: "pointer" }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 16px 40px rgba(99,102,241,0.12)"; e.currentTarget.style.borderColor = "#c7d2fe"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)"; e.currentTarget.style.borderColor = "#e2e8f0"; }}
              >
                <div style={{ height: 140, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 52 }}>📚</div>
                <div style={{ padding: 20 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1e293b", marginBottom: 6, lineHeight: 1.3 }}>{c.title}</h3>
                  <p style={{ fontSize: 13, color: "#94a3b8", marginBottom: 14, lineHeight: 1.5, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{c.description}</p>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      <span style={{ fontSize: 11, background: "#eef2ff", color: "#6366f1", padding: "3px 9px", borderRadius: 999, fontWeight: 700 }}>{c.language}</span>
                      <span style={{ fontSize: 11, background: "#f1f5f9", color: "#64748b", padding: "3px 9px", borderRadius: 999, fontWeight: 600 }}>{c.category}</span>
                    </div>
                    <span style={{ fontSize: 16, fontWeight: 800, color: c.is_free ? "#10b981" : "#1e293b" }}>
                      {c.is_free ? "Free" : `₹${c.price}`}
                    </span>
                  </div>
                  <div style={{ marginTop: 14, padding: "10px 0", borderTop: "1px solid #f1f5f9", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <span style={{ fontSize: 12, color: "#94a3b8" }}>👥 {c._count?.enrollments || 0} enrolled</span>
                    <span style={{ fontSize: 13, color: "#6366f1", fontWeight: 700 }}>View Course →</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}