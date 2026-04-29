"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";

export default function InstituteTeachersPage() {
  const [teachers, setTeachers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "Teacher@123" });
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  const fetchTeachers = () => {
    api.get("/api/users?role=teacher").then(r => setTeachers(r.data.users || [])).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { fetchTeachers(); }, []);

  const addTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/api/users/invite-teacher", form);
      setShowAdd(false);
      setForm({ name: "", email: "", password: "Teacher@123" });
      fetchTeachers();
    } catch (err: any) {
      alert(err.response?.data?.error || "Failed to add teacher");
    } finally {
      setSaving(false);
    }
  };

  const filtered = teachers.filter(t =>
    t.name?.toLowerCase().includes(search.toLowerCase()) ||
    t.email?.toLowerCase().includes(search.toLowerCase())
  );

  const inp: React.CSSProperties = { width: "100%", padding: "11px 14px", borderRadius: 11, border: "1px solid #e2e8f0", background: "#f8fafc", color: "#1e293b", fontSize: 14, outline: "none" };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
        <div>
          <h2 style={{ fontSize: 26, fontWeight: 800, color: "#1e293b" }}>Teachers</h2>
          <p style={{ fontSize: 14, color: "#64748b", marginTop: 4 }}>{teachers.length} teachers in your institute</p>
        </div>
        <button onClick={() => setShowAdd(true)}
          style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", color: "#fff", padding: "11px 22px", borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
          + Add Teacher
        </button>
      </div>

      <input placeholder="🔍  Search teachers..."
        value={search} onChange={e => setSearch(e.target.value)}
        style={{ width: "100%", maxWidth: 360, padding: "11px 16px", borderRadius: 12, border: "1px solid #e2e8f0", background: "#fff", color: "#1e293b", fontSize: 14, outline: "none", marginBottom: 24 }}
      />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 18 }}>
        {loading ? (
          <div style={{ gridColumn: "1/-1", display: "flex", justifyContent: "center", padding: 60 }}>
            <div style={{ width: 32, height: 32, border: "3px solid #e0e7ff", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "64px 0", background: "#fff", borderRadius: 20, border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: 52, marginBottom: 14 }}>👨‍🏫</div>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: "#1e293b", marginBottom: 6 }}>No teachers yet</h3>
            <p style={{ fontSize: 14, color: "#94a3b8", marginBottom: 20 }}>Add your first teacher to get started</p>
            <button onClick={() => setShowAdd(true)}
              style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", color: "#fff", padding: "11px 24px", borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
              + Add Teacher
            </button>
          </div>
        ) : filtered.map((t: any) => (
          <div key={t.id} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, padding: 24, boxShadow: "0 2px 8px rgba(0,0,0,0.04)", transition: "all 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.08)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)"; }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
              <div style={{ width: 52, height: 52, borderRadius: "50%", background: "linear-gradient(135deg,#3b82f6,#1d4ed8)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 800, color: "#fff", flexShrink: 0 }}>
                {t.avatar_url ? <img src={t.avatar_url} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} alt="" /> : t.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#1e293b" }}>{t.name}</div>
                <div style={{ fontSize: 13, color: "#94a3b8" }}>{t.email}</div>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 14, borderTop: "1px solid #f1f5f9" }}>
              <span style={{ fontSize: 13, color: "#64748b" }}>📚 {t._count?.courses || 0} courses</span>
              <span style={{ fontSize: 12, fontWeight: 700, padding: "3px 10px", borderRadius: 999, background: t.is_active ? "#ecfdf5" : "#fef2f2", color: t.is_active ? "#10b981" : "#ef4444", border: `1px solid ${t.is_active ? "#a7f3d0" : "#fecaca"}` }}>
                {t.is_active ? "Active" : "Inactive"}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Add Teacher Modal */}
      {showAdd && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, backdropFilter: "blur(6px)" }}>
          <div style={{ background: "#fff", borderRadius: 24, padding: 36, width: "100%", maxWidth: 460, boxShadow: "0 24px 64px rgba(0,0,0,0.15)" }}>
            <h3 style={{ fontSize: 20, fontWeight: 800, color: "#1e293b", marginBottom: 6 }}>Add New Teacher</h3>
            <p style={{ fontSize: 14, color: "#64748b", marginBottom: 24 }}>Teacher will be added to your institute automatically</p>
            <form onSubmit={addTeacher} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {[
                { label: "Full Name", name: "name", placeholder: "Ramesh Kumar", type: "text" },
                { label: "Email Address", name: "email", placeholder: "ramesh@teacher.com", type: "email" },
                { label: "Temporary Password", name: "password", placeholder: "Teacher@123", type: "text" },
              ].map(f => (
                <div key={f.name}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 7 }}>{f.label}</label>
                  <input type={f.type} required placeholder={f.placeholder}
                    value={form[f.name as keyof typeof form]}
                    onChange={e => setForm(p => ({ ...p, [f.name]: e.target.value }))}
                    style={inp}
                    onFocus={e => (e.currentTarget.style.borderColor = "#6366f1")}
                    onBlur={e => (e.currentTarget.style.borderColor = "#e2e8f0")}
                  />
                </div>
              ))}
              <div style={{ background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 10, padding: 12, fontSize: 13, color: "#92400e", marginTop: 4 }}>
                💡 The teacher will receive login credentials and be automatically assigned to your institute.
              </div>
              <div style={{ display: "flex", gap: 12, marginTop: 4 }}>
                <button type="button" onClick={() => setShowAdd(false)}
                  style={{ flex: 1, padding: "12px 0", borderRadius: 11, border: "1px solid #e2e8f0", background: "#f8fafc", color: "#64748b", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
                  Cancel
                </button>
                <button type="submit" disabled={saving}
                  style={{ flex: 1, padding: "12px 0", borderRadius: 11, border: "none", background: saving ? "rgba(99,102,241,0.5)" : "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", fontSize: 14, fontWeight: 700, cursor: saving ? "not-allowed" : "pointer" }}>
                  {saving ? "Adding..." : "Add Teacher"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}