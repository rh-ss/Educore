"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

export default function InstituteTestsPage() {
  const router = useRouter();
  const [tests,   setTests]   = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    title: "", duration_minutes: "60", total_marks: "100",
    passing_marks: "35", course_id: "",
  });
  const [saving,   setSaving]  = useState(false);
  const [courses,  setCourses] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      api.get("/api/tests"),
      api.get("/api/courses"),
    ]).then(([t, c]) => {
      setTests(t.data.tests || []);
      setCourses(c.data.courses || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const createTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/api/tests", form);
      setShowCreate(false);
      const res = await api.get("/api/tests");
      setTests(res.data.tests || []);
    } catch (err: any) {
      alert(err.response?.data?.error || "Failed to create test");
    } finally {
      setSaving(false);
    }
  };

  const inp: React.CSSProperties = {
    width: "100%", padding: "11px 14px", borderRadius: 11,
    border: "1px solid #e2e8f0", background: "#f8fafc",
    color: "#1e293b", fontSize: 14, outline: "none",
  };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
        <div>
          <h2 style={{ fontSize: 26, fontWeight: 800, color: "#1e293b" }}>Tests</h2>
          <p style={{ fontSize: 14, color: "#64748b", marginTop: 4 }}>{tests.length} tests created</p>
        </div>
        <button onClick={() => setShowCreate(true)}
          style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", color: "#fff", padding: "11px 22px", borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
          + Create Test
        </button>
      </div>

      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: 60 }}>
          <div style={{ width: 32, height: 32, border: "3px solid #e0e7ff", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      ) : tests.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 0", background: "#fff", borderRadius: 20, border: "1px solid #e2e8f0" }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>📝</div>
          <h3 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", marginBottom: 8 }}>No tests yet</h3>
          <p style={{ fontSize: 14, color: "#94a3b8", marginBottom: 24 }}>Create your first test to assess students</p>
          <button onClick={() => setShowCreate(true)}
            style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", color: "#fff", padding: "12px 28px", borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
            + Create First Test
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {tests.map((t: any) => (
            <div key={t.id} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 18, padding: 24, display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 2px 6px rgba(0,0,0,0.04)", transition: "all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 8px 20px rgba(0,0,0,0.08)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 2px 6px rgba(0,0,0,0.04)"; }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ width: 48, height: 48, borderRadius: 14, background: "#eef2ff", border: "1px solid #c7d2fe", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>📝</div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#1e293b", marginBottom: 4 }}>{t.title}</div>
                  <div style={{ fontSize: 13, color: "#64748b", display: "flex", gap: 16 }}>
                    <span>⏱ {t.duration_minutes} min</span>
                    <span>🎯 {t.total_marks} marks</span>
                    <span>❓ {t._count?.questions || 0} questions</span>
                    <span>👥 {t._count?.attempts || 0} attempts</span>
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 12, fontWeight: 700, padding: "5px 12px", borderRadius: 999, background: t.is_published ? "#ecfdf5" : "#fffbeb", color: t.is_published ? "#10b981" : "#f59e0b", border: `1px solid ${t.is_published ? "#a7f3d0" : "#fde68a"}` }}>
                  {t.is_published ? "Published" : "Draft"}
                </span>
                <button
                  onClick={() => router.push(`/dashboard/tests/${t.id}/questions`)}
                  style={{ padding: "8px 16px", borderRadius: 10, border: "1px solid #c7d2fe", background: "#eef2ff", color: "#6366f1", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
                  Add Questions →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Test Modal */}
      {showCreate && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, backdropFilter: "blur(6px)" }}>
          <div style={{ background: "#fff", borderRadius: 24, padding: 36, width: "100%", maxWidth: 480, boxShadow: "0 24px 64px rgba(0,0,0,0.15)" }}>
            <h3 style={{ fontSize: 20, fontWeight: 800, color: "#1e293b", marginBottom: 24 }}>Create New Test</h3>
            <form onSubmit={createTest} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 7 }}>Test Title *</label>
                <input required placeholder="JEE Mock Test 1" value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))} style={inp}
                  onFocus={e => (e.currentTarget.style.borderColor = "#6366f1")}
                  onBlur={e => (e.currentTarget.style.borderColor = "#e2e8f0")}
                />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                {[
                  { label: "Duration (min)", field: "duration_minutes", placeholder: "60" },
                  { label: "Total Marks",    field: "total_marks",      placeholder: "100" },
                  { label: "Passing Marks",  field: "passing_marks",    placeholder: "35" },
                ].map(f => (
                  <div key={f.field}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>{f.label}</label>
                    <input type="number" placeholder={f.placeholder}
                      value={form[f.field as keyof typeof form]}
                      onChange={e => setForm(p => ({ ...p, [f.field]: e.target.value }))}
                      style={{ ...inp, padding: "9px 12px" }}
                    />
                  </div>
                ))}
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 7 }}>Link to Course (optional)</label>
                <select value={form.course_id} onChange={e => setForm(f => ({ ...f, course_id: e.target.value }))}
                  style={{ ...inp, background: "#fff" }}>
                  <option value="">No specific course</option>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
              </div>
              <div style={{ display: "flex", gap: 12, marginTop: 4 }}>
                <button type="button" onClick={() => setShowCreate(false)}
                  style={{ flex: 1, padding: "12px 0", borderRadius: 11, border: "1px solid #e2e8f0", background: "#f8fafc", color: "#64748b", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
                  Cancel
                </button>
                <button type="submit" disabled={saving}
                  style={{ flex: 1, padding: "12px 0", borderRadius: 11, border: "none", background: saving ? "rgba(99,102,241,0.5)" : "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", fontSize: 14, fontWeight: 700, cursor: saving ? "not-allowed" : "pointer" }}>
                  {saving ? "Creating..." : "Create Test"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}