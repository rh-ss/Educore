"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import toast from "react-hot-toast";

export default function CoursesPage() {
  const router = useRouter();
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Assign Teacher states
  const [assignModal, setAssignModal] = useState<{ courseId: string; current: any } | null>(null);
  const [teachers, setTeachers]       = useState<any[]>([]);
  const [assigning, setAssigning]     = useState(false);

  useEffect(() => {
    Promise.all([
      api.get("/api/courses"),
      api.get("/api/users?role=teacher"),
    ]).then(([c, t]) => {
      setCourses(c.data.courses || []);
      setTeachers(t.data.users  || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const assignTeacher = async (courseId: string, teacherId: string) => {
    setAssigning(true);
    try {
      await api.patch(`/api/courses/${courseId}/assign-teacher`, { teacher_id: teacherId });
      const res = await api.get("/api/courses");
      setCourses(res.data.courses || []);
      setAssignModal(null);
      toast.success("Teacher assigned!");
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to assign");
    } finally { setAssigning(false); }
  };

  const filtered = courses.filter(c =>
    c.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
        <div>
          <h2 style={{ fontSize: 28, fontWeight: 800, color: "#1e293b", letterSpacing: "-0.5px" }}>Courses</h2>
          <p style={{ fontSize: 14, color: "#64748b", marginTop: 4 }}>{courses.length} courses in your institute</p>
        </div>
        <button onClick={() => router.push("/dashboard/courses/new")}
          style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", color: "#fff", padding: "11px 22px", borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
          + Create Course
        </button>
      </div>

      <input placeholder="🔍  Search courses..."
        value={search} onChange={e => setSearch(e.target.value)}
        style={{ width: "100%", maxWidth: 360, padding: "11px 16px", borderRadius: 12, border: "1px solid #e2e8f0", background: "#fff", color: "#1e293b", fontSize: 14, outline: "none", marginBottom: 24, boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}
      />

      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: 60 }}>
          <div style={{ width: 36, height: 36, border: "3px solid #e0e7ff", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 0", background: "#fff", borderRadius: 20, border: "1px solid #e2e8f0" }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>📚</div>
          <h3 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", marginBottom: 8 }}>No courses yet</h3>
          <p style={{ fontSize: 14, color: "#94a3b8", marginBottom: 24 }}>Create your first course to get started</p>
          <button onClick={() => router.push("/dashboard/courses/new")}
            style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", color: "#fff", padding: "12px 28px", borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
            + Create Your First Course
          </button>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 20 }}>
          {filtered.map((c: any) => (
            <div key={c.id} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.04)", transition: "all 0.2s", cursor: "pointer" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 12px 32px rgba(0,0,0,0.1)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)"; }}
            >
              {/* Thumbnail */}
              <div style={{ height: 140, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 48, position: "relative" }}>
                📚
                <span style={{ position: "absolute", top: 12, right: 12, fontSize: 11, fontWeight: 700, padding: "4px 10px", borderRadius: 999, background: c.is_published ? "rgba(16,185,129,0.9)" : "rgba(245,158,11,0.9)", color: "#fff" }}>
                  {c.is_published ? "● Live" : "● Draft"}
                </span>
              </div>
              <div style={{ padding: 20 }}>
                <h4 style={{ fontSize: 16, fontWeight: 700, color: "#1e293b", marginBottom: 6, lineHeight: 1.3 }}>{c.title}</h4>
                <p style={{ fontSize: 13, color: "#94a3b8", marginBottom: 14, lineHeight: 1.5, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                  {c.description}
                </p>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", gap: 8 }}>
                    <span style={{ fontSize: 12, background: "#f1f5f9", color: "#64748b", padding: "4px 10px", borderRadius: 999, fontWeight: 600 }}>{c.language}</span>
                    <span style={{ fontSize: 12, background: "#eef2ff", color: "#6366f1", padding: "4px 10px", borderRadius: 999, fontWeight: 600 }}>{c.category}</span>
                  </div>
                  <span style={{ fontSize: 16, fontWeight: 800, color: c.is_free ? "#10b981" : "#1e293b" }}>
                    {c.is_free ? "Free" : `₹${c.price}`}
                  </span>
                </div>
                <button onClick={() => router.push(`/dashboard/courses/${c.id}/edit`)}
                  style={{ marginTop: 16, width: "100%", padding: "10px 0", borderRadius: 10, border: "1px solid #e2e8f0", background: "#f8fafc", color: "#6366f1", fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all 0.2s" }}
                  onMouseEnter={e => { e.currentTarget.style.background = "#eef2ff"; e.currentTarget.style.borderColor = "#c7d2fe"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "#f8fafc"; e.currentTarget.style.borderColor = "#e2e8f0"; }}
                >
                  Edit Course →
                </button>
                <button
                  onClick={e => { e.stopPropagation(); setAssignModal({ courseId: c.id, current: c.teacher }); }}
                  style={{ marginTop: 8, width: "100%", padding: "9px 0", borderRadius: 10, border: "1px solid #a7f3d0", background: "#ecfdf5", color: "#10b981", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
                  👨‍🏫 {c.teacher ? `Assigned: ${c.teacher.name}` : "Assign Teacher"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Assign Teacher Modal */}
      {assignModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, backdropFilter: "blur(6px)" }}>
          <div style={{ background: "#fff", borderRadius: 24, padding: 32, width: "100%", maxWidth: 440, boxShadow: "0 24px 64px rgba(0,0,0,0.15)" }}>
            <h3 style={{ fontSize: 18, fontWeight: 800, color: "#1e293b", marginBottom: 6 }}>Assign Teacher</h3>
            <p style={{ fontSize: 14, color: "#64748b", marginBottom: 20 }}>
              {assignModal.current ? `Current: ${assignModal.current.name}` : "No teacher assigned yet"}
            </p>

            {teachers.length === 0 ? (
              <div style={{ textAlign: "center", padding: "24px 0", color: "#94a3b8", fontSize: 14 }}>
                No teachers in your institute yet.<br/>
                <button onClick={() => router.push("/dashboard/teachers")}
                  style={{ marginTop: 12, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", color: "#fff", padding: "8px 20px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 700 }}>
                  Add Teachers First →
                </button>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
                {teachers.map((t: any) => (
                  <button key={t.id}
                    onClick={() => assignTeacher(assignModal.courseId, t.id)}
                    disabled={assigning}
                    style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 16px", borderRadius: 12, border: `2px solid ${assignModal.current?.id === t.id ? "#6366f1" : "#e2e8f0"}`, background: assignModal.current?.id === t.id ? "#eef2ff" : "#f8fafc", cursor: "pointer", transition: "all 0.15s", textAlign: "left" }}
                    onMouseEnter={e => { if (assignModal.current?.id !== t.id) e.currentTarget.style.borderColor = "#c7d2fe"; }}
                    onMouseLeave={e => { if (assignModal.current?.id !== t.id) e.currentTarget.style.borderColor = "#e2e8f0"; }}
                  >
                    <div style={{ width: 40, height: 40, borderRadius: "50%", background: "linear-gradient(135deg,#3b82f6,#1d4ed8)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 800, color: "#fff", flexShrink: 0 }}>
                      {t.avatar_url ? <img src={t.avatar_url} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} alt="" /> : t.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "#1e293b" }}>{t.name}</div>
                      <div style={{ fontSize: 12, color: "#94a3b8" }}>{t.email}</div>
                    </div>
                    {assignModal.current?.id === t.id && (
                      <span style={{ marginLeft: "auto", fontSize: 16 }}>✅</span>
                    )}
                  </button>
                ))}
              </div>
            )}

            <button onClick={() => setAssignModal(null)}
              style={{ width: "100%", padding: "12px 0", borderRadius: 11, border: "1px solid #e2e8f0", background: "#f8fafc", color: "#64748b", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}