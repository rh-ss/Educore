"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";

export default function DoubtSection({ courseId }: { courseId: string }) {
  const [doubts,   setDoubts]   = useState<any[]>([]);
  const [message,  setMessage]  = useState("");
  const [posting,  setPosting]  = useState(false);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    api.get(`/api/doubts?course_id=${courseId}`)
      .then(r => setDoubts(r.data.doubts || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [courseId]);

  const postDoubt = async () => {
    if (!message.trim()) return;
    setPosting(true);
    try {
      const res = await api.post("/api/doubts", { course_id: courseId, message });
      setDoubts(d => [res.data.doubt, ...d]);
      setMessage("");
    } catch (err: any) {
      alert(err.response?.data?.error || "Failed to post doubt");
    } finally {
      setPosting(false);
    }
  };

  return (
    <div style={{ marginTop: 40, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, padding: 28 }}>
      <h3 style={{ fontSize: 18, fontWeight: 700, color: "#1e293b", marginBottom: 20 }}>
        💬 Doubt & Q&A ({doubts.length})
      </h3>

      {/* Ask question */}
      <div style={{ marginBottom: 24 }}>
        <textarea
          placeholder="Ask a question about this course..."
          value={message}
          onChange={e => setMessage(e.target.value)}
          rows={3}
          style={{ width: "100%", padding: "12px 16px", borderRadius: 12, border: "1px solid #e2e8f0", background: "#f8fafc", color: "#1e293b", fontSize: 14, outline: "none", resize: "vertical", fontFamily: "Inter, sans-serif", marginBottom: 10 }}
          onFocus={e => (e.currentTarget.style.borderColor = "#6366f1")}
          onBlur={e => (e.currentTarget.style.borderColor = "#e2e8f0")}
        />
        <button onClick={postDoubt} disabled={posting || !message.trim()}
          style={{ padding: "10px 24px", borderRadius: 10, border: "none", background: posting || !message.trim() ? "rgba(99,102,241,0.4)" : "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
          {posting ? "Posting..." : "Post Question →"}
        </button>
      </div>

      {/* Doubts list */}
      {loading ? (
        <div style={{ textAlign: "center", padding: 20, color: "#94a3b8" }}>Loading...</div>
      ) : doubts.length === 0 ? (
        <div style={{ textAlign: "center", padding: "24px 0", color: "#94a3b8", fontSize: 14 }}>
          No questions yet. Be the first to ask!
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {doubts.map((d: any) => (
            <div key={d.id} style={{ border: "1px solid #f1f5f9", borderRadius: 14, padding: 16 }}>
              {/* Question */}
              <div style={{ display: "flex", gap: 12, marginBottom: d.reply ? 12 : 0 }}>
                <div style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, color: "#fff", flexShrink: 0 }}>
                  {d.student?.name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#1e293b", marginBottom: 3 }}>
                    {d.student?.name}
                    <span style={{ fontSize: 11, color: "#94a3b8", fontWeight: 400, marginLeft: 8 }}>
                      {new Date(d.created_at).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                  <p style={{ fontSize: 14, color: "#374151", margin: 0, lineHeight: 1.6 }}>{d.message}</p>
                </div>
              </div>

              {/* Reply */}
              {d.reply && (
                <div style={{ background: "#f0fdf4", borderRadius: 10, padding: "12px 14px", marginLeft: 46, display: "flex", gap: 10 }}>
                  <span style={{ fontSize: 16, flexShrink: 0 }}>👨‍🏫</span>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "#16a34a", marginBottom: 3 }}>
                      {d.replier?.name || "Teacher"}
                    </div>
                    <p style={{ fontSize: 14, color: "#374151", margin: 0, lineHeight: 1.6 }}>{d.reply}</p>
                  </div>
                </div>
              )}

              {!d.reply && (
                <div style={{ marginLeft: 46, marginTop: 8 }}>
                  <span style={{ fontSize: 12, color: "#f59e0b", background: "#fffbeb", padding: "3px 10px", borderRadius: 999, border: "1px solid #fde68a", fontWeight: 600 }}>
                    ⏳ Awaiting teacher reply
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}