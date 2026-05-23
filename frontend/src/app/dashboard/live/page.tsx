"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

export default function LiveClassPage() {
  const router = useRouter();
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [courses, setCourses] = useState<any[]>([]);
  const [form, setForm] = useState({
    title: "", course_id: "", scheduled_at: "",
    duration_minutes: "60", description: "",
  });

  useEffect(() => {
    Promise.all([
      api.get("/api/live"),
      api.get("/api/courses"),
    ]).then(([l, c]) => {
      setClasses(l.data.classes || []);
      setCourses(c.data.courses || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.post("/api/live", form);
      setClasses(p => [res.data.class, ...p]);
      setShowCreate(false);
      setForm({ title: "", course_id: "", scheduled_at: "", duration_minutes: "60", description: "" });
    } catch (err: any) {
      alert(err.response?.data?.error || "Failed to create class");
    } finally { setSaving(false); }
  };

  const inp: React.CSSProperties = {
    width: "100%", padding: "11px 14px", borderRadius: 12,
    border: "1px solid #e2e8f0", background: "#f8fafc",
    color: "#1e293b", fontSize: 14, outline: "none", fontFamily: "Inter, sans-serif",
  };

  const statusColor = (s: string) => ({
    scheduled: { bg: "#eff6ff", color: "#3b82f6", border: "#bfdbfe" },
    live:       { bg: "#fef3c7", color: "#d97706", border: "#fde68a" },
    ended:      { bg: "#f0fdf4", color: "#16a34a", border: "#bbf7d0" },
  }[s] || { bg: "#f1f5f9", color: "#64748b", border: "#e2e8f0" });

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
        <div>
          <h2 style={{ fontSize: 26, fontWeight: 800, color: "#1e293b" }}>Live Classes</h2>
          <p style={{ fontSize: 14, color: "#64748b", marginTop: 4 }}>Schedule and manage live classes via OBS + Bunny.net</p>
        </div>
        <button onClick={() => setShowCreate(true)}
          style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", color: "#fff", padding: "11px 22px", borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
          📡 Schedule Live Class
        </button>
      </div>

      {/* OBS Setup Guide */}
      <div style={{ background: "linear-gradient(135deg,#eef2ff,#f5f3ff)", border: "1px solid #c7d2fe", borderRadius: 20, padding: 24, marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
          <span style={{ fontSize: 32, flexShrink: 0 }}>🎬</span>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 800, color: "#3730a3", marginBottom: 8 }}>How to go LIVE with OBS + Bunny.net</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 12 }}>
              {[
                { step: "1", text: "Create a live class below", icon: "📝" },
                { step: "2", text: "Copy the RTMP URL + Stream Key", icon: "🔑" },
                { step: "3", text: "Open OBS → Settings → Stream", icon: "🎥" },
                { step: "4", text: "Paste RTMP URL + Key → Start Streaming", icon: "🚀" },
              ].map(s => (
                <div key={s.step} style={{ background: "rgba(255,255,255,0.7)", borderRadius: 12, padding: "12px 16px", display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#6366f1", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, color: "#fff", flexShrink: 0 }}>
                    {s.step}
                  </div>
                  <span style={{ fontSize: 13, color: "#4338ca", fontWeight: 500 }}>{s.icon} {s.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Classes list */}
      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: 60 }}>
          <div style={{ width: 32, height: 32, border: "3px solid #e0e7ff", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      ) : classes.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 0", background: "#fff", borderRadius: 20, border: "1px solid #e2e8f0" }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>📡</div>
          <h3 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", marginBottom: 8 }}>No live classes scheduled</h3>
          <p style={{ fontSize: 14, color: "#94a3b8", marginBottom: 24 }}>Schedule your first live class to start teaching live</p>
          <button onClick={() => setShowCreate(true)}
            style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", color: "#fff", padding: "12px 28px", borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
            Schedule First Class
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {classes.map((cls: any) => {
            const sc = statusColor(cls.status);
            return (
              <div key={cls.id} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, padding: 24, boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                      <h3 style={{ fontSize: 18, fontWeight: 700, color: "#1e293b" }}>{cls.title}</h3>
                      <span style={{ fontSize: 12, fontWeight: 700, padding: "4px 12px", borderRadius: 999, background: sc.bg, color: sc.color, border: `1px solid ${sc.border}`, textTransform: "capitalize" }}>
                        {cls.status === "live" ? "🔴 LIVE" : cls.status}
                      </span>
                    </div>
                    <div style={{ display: "flex", gap: 20, fontSize: 13, color: "#64748b" }}>
                      <span>📅 {new Date(cls.scheduled_at).toLocaleString("en-IN")}</span>
                      <span>⏱ {cls.duration_minutes} min</span>
                      {cls.course && <span>📚 {cls.course.title}</span>}
                    </div>
                    {cls.description && <p style={{ fontSize: 13, color: "#94a3b8", marginTop: 8 }}>{cls.description}</p>}
                  </div>
                  <div style={{ display: "flex", gap: 10, flexShrink: 0 }}>
                    {cls.status === "scheduled" && (
                      <button
                        onClick={() => {
                          const info = `RTMP URL: rtmp://live.bunnycdn.com/live\nStream Key: ${cls.stream_key || "Get from Bunny.net dashboard"}\n\nCopy these into OBS → Settings → Stream`;
                          alert(info);
                        }}
                        style={{ padding: "9px 18px", borderRadius: 10, border: "1px solid #c7d2fe", background: "#eef2ff", color: "#6366f1", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
                        🔑 OBS Setup
                      </button>
                    )}
                    {cls.status === "live" && (
                      <button
                        onClick={() => router.push(`/learn/live/${cls.id}`)}
                        style={{ padding: "9px 18px", borderRadius: 10, border: "none", background: "linear-gradient(135deg,#ef4444,#dc2626)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
                        🔴 View Live
                      </button>
                    )}
                    {cls.recording_url && (
                      <a href={cls.recording_url} target="_blank" rel="noreferrer"
                        style={{ padding: "9px 18px", borderRadius: 10, border: "1px solid #a7f3d0", background: "#ecfdf5", color: "#10b981", fontSize: 13, fontWeight: 700, cursor: "pointer", textDecoration: "none" }}>
                        🎬 Recording
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Modal */}
      {showCreate && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, backdropFilter: "blur(6px)" }}>
          <div style={{ background: "#fff", borderRadius: 24, padding: 36, width: "100%", maxWidth: 520, boxShadow: "0 24px 64px rgba(0,0,0,0.15)", maxHeight: "90vh", overflow: "auto" }}>
            <h3 style={{ fontSize: 20, fontWeight: 800, color: "#1e293b", marginBottom: 6 }}>Schedule Live Class</h3>
            <p style={{ fontSize: 14, color: "#64748b", marginBottom: 24 }}>After creating, you'll get OBS stream settings</p>
            <form onSubmit={create} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 7 }}>Class Title *</label>
                <input required placeholder="e.g. JEE Physics - Chapter 3 Live" value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))} style={inp}
                  onFocus={e => (e.currentTarget.style.borderColor = "#6366f1")}
                  onBlur={e => (e.currentTarget.style.borderColor = "#e2e8f0")}
                />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 7 }}>Link to Course</label>
                <select value={form.course_id} onChange={e => setForm(f => ({ ...f, course_id: e.target.value }))}
                  style={{ ...inp, background: "#fff" }}>
                  <option value="">No specific course</option>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 7 }}>Scheduled Date & Time *</label>
                  <input required type="datetime-local" value={form.scheduled_at}
                    onChange={e => setForm(f => ({ ...f, scheduled_at: e.target.value }))}
                    style={inp}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 7 }}>Duration (minutes)</label>
                  <input type="number" value={form.duration_minutes}
                    onChange={e => setForm(f => ({ ...f, duration_minutes: e.target.value }))}
                    style={inp} placeholder="60"
                  />
                </div>
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 7 }}>Description</label>
                <textarea value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="What will be covered in this class?" rows={3}
                  style={{ ...inp, resize: "vertical" }}
                />
              </div>
              <div style={{ background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 12, padding: 14 }}>
                <p style={{ fontSize: 13, color: "#92400e", margin: 0 }}>
                  💡 After creating, you'll get your Bunny.net RTMP URL and Stream Key to paste into OBS. The recording will auto-save when you end the stream.
                </p>
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                <button type="button" onClick={() => setShowCreate(false)}
                  style={{ flex: 1, padding: "12px 0", borderRadius: 11, border: "1px solid #e2e8f0", background: "#f8fafc", color: "#64748b", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
                  Cancel
                </button>
                <button type="submit" disabled={saving}
                  style={{ flex: 1, padding: "12px 0", borderRadius: 11, border: "none", background: saving ? "rgba(99,102,241,0.5)" : "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", fontSize: 14, fontWeight: 700, cursor: saving ? "not-allowed" : "pointer" }}>
                  {saving ? "Creating..." : "📡 Schedule Class"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
