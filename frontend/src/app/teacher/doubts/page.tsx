"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";

export default function TeacherDoubtsPage() {
  const [doubts,   setDoubts]   = useState<any[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [filter,   setFilter]   = useState<"all"|"pending"|"answered">("pending");
  const [replyMap, setReplyMap] = useState<Record<string, string>>({});
  const [saving,   setSaving]   = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    api.get(`/api/doubts${filter !== "all" ? `?status=${filter}` : ""}`)
      .then(r => setDoubts(r.data.doubts || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filter]);

  const submitReply = async (doubtId: string) => {
    const reply = replyMap[doubtId]?.trim();
    if (!reply) return;
    setSaving(doubtId);
    try {
      await api.patch(`/api/doubts/${doubtId}/reply`, { reply });
      setDoubts(d => d.map(x => x.id === doubtId ? { ...x, reply, replied_by: "You" } : x));
      setReplyMap(m => { const n = { ...m }; delete n[doubtId]; return n; });
    } catch (err: any) {
      alert(err.response?.data?.error || "Failed to reply");
    } finally {
      setSaving(null);
    }
  };

  const pending  = doubts.filter(d => !d.reply).length;
  const answered = doubts.filter(d =>  d.reply).length;

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 26, fontWeight: 800, color: "#1e3a5f" }}>Student Doubts</h2>
        <p style={{ fontSize: 14, color: "#64748b", marginTop: 4 }}>Answer student questions to help them learn better</p>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 28 }}>
        {[
          { label: "Total",    val: doubts.length, color: "#6366f1", bg: "#eef2ff" },
          { label: "Pending",  val: pending,        color: "#f59e0b", bg: "#fffbeb" },
          { label: "Answered", val: answered,        color: "#10b981", bg: "#ecfdf5" },
        ].map((s, i) => (
          <div key={i} style={{ background: "#fff", border: `1px solid ${s.bg}`, borderRadius: 16, padding: "18px 20px", display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: s.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
              {i === 0 ? "💬" : i === 1 ? "⏳" : "✅"}
            </div>
            <div>
              <div style={{ fontSize: 26, fontWeight: 800, color: s.color }}>{s.val}</div>
              <div style={{ fontSize: 13, color: "#64748b" }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        {(["pending","answered","all"] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{ padding: "8px 18px", borderRadius: 10, border: `1px solid ${filter === f ? "#3b82f6" : "#e2e8f0"}`, background: filter === f ? "#eff6ff" : "#fff", color: filter === f ? "#3b82f6" : "#64748b", fontSize: 13, fontWeight: 600, cursor: "pointer", textTransform: "capitalize" }}>
            {f === "pending" ? `⏳ Pending (${pending})` : f === "answered" ? `✅ Answered (${answered})` : "All"}
          </button>
        ))}
      </div>

      {/* Doubts list */}
      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: 60 }}>
          <div style={{ width: 32, height: 32, border: "3px solid #bfdbfe", borderTop: "3px solid #3b82f6", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      ) : doubts.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 0", background: "#fff", borderRadius: 20, border: "1px solid #e2e8f0" }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>💬</div>
          <h3 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", marginBottom: 8 }}>
            {filter === "pending" ? "No pending doubts!" : "No doubts yet"}
          </h3>
          <p style={{ fontSize: 14, color: "#94a3b8" }}>
            {filter === "pending" ? "All caught up 🎉" : "Students will post questions here"}
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {doubts.map((d: any) => (
            <div key={d.id} style={{ background: "#fff", border: `1px solid ${d.reply ? "#a7f3d0" : "#fde68a"}`, borderRadius: 20, padding: 24, boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
              {/* Question */}
              <div style={{ display: "flex", alignItems: "flex-start", gap: 14, marginBottom: d.reply ? 20 : 16 }}>
                <div style={{ width: 40, height: 40, borderRadius: "50%", background: "linear-gradient(135deg,#3b82f6,#1d4ed8)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 800, color: "#fff", flexShrink: 0 }}>
                  {d.student?.name?.[0]?.toUpperCase()}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: "#1e293b" }}>{d.student?.name}</span>
                    <span style={{ fontSize: 11, background: "#eff6ff", color: "#3b82f6", padding: "2px 8px", borderRadius: 999, fontWeight: 600 }}>
                      {d.course?.title}
                    </span>
                    <span style={{ fontSize: 12, color: "#94a3b8", marginLeft: "auto" }}>
                      {new Date(d.created_at).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                  <p style={{ fontSize: 15, color: "#374151", lineHeight: 1.6, margin: 0 }}>{d.message}</p>
                </div>
              </div>

              {/* Existing reply */}
              {d.reply && (
                <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 14, padding: 16, marginBottom: 8, display: "flex", gap: 12 }}>
                  <span style={{ fontSize: 20, flexShrink: 0 }}>✅</span>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#16a34a", marginBottom: 4 }}>Your Answer</div>
                    <p style={{ fontSize: 14, color: "#374151", margin: 0, lineHeight: 1.6 }}>{d.reply}</p>
                  </div>
                </div>
              )}

              {/* Reply form — only if not answered */}
              {!d.reply && (
                <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                  <textarea
                    placeholder="Type your answer here..."
                    value={replyMap[d.id] || ""}
                    onChange={e => setReplyMap(m => ({ ...m, [d.id]: e.target.value }))}
                    rows={2}
                    style={{ flex: 1, padding: "10px 14px", borderRadius: 12, border: "1px solid #e2e8f0", background: "#f8fafc", color: "#1e293b", fontSize: 14, outline: "none", resize: "vertical", fontFamily: "Inter, sans-serif" }}
                    onFocus={e => (e.currentTarget.style.borderColor = "#3b82f6")}
                    onBlur={e => (e.currentTarget.style.borderColor = "#e2e8f0")}
                  />
                  <button
                    onClick={() => submitReply(d.id)}
                    disabled={saving === d.id || !replyMap[d.id]?.trim()}
                    style={{ padding: "0 20px", borderRadius: 12, border: "none", background: saving === d.id || !replyMap[d.id]?.trim() ? "rgba(59,130,246,0.4)" : "linear-gradient(135deg,#3b82f6,#1d4ed8)", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" }}>
                    {saving === d.id ? "..." : "Reply ✓"}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}