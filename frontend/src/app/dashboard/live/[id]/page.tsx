"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import api from "@/lib/api";

export default function LiveWatchPage() {
  const params  = useParams();
  const liveId  = String(params.id);
  const router  = useRouter();
  const [cls, setCls]       = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/api/live/${liveId}`)
      .then(r => setCls(r.data.class))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [liveId]);

  if (loading) return (
    <div style={{ minHeight: "100vh", background: "#0f172a", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 40, height: 40, border: "3px solid rgba(99,102,241,0.3)", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if (!cls) return (
    <div style={{ minHeight: "100vh", background: "#0f172a", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>😕</div>
        <p style={{ color: "rgba(226,232,240,0.6)" }}>Live class not found</p>
        <button onClick={() => router.push("/learn")} style={{ marginTop: 16, background: "#6366f1", border: "none", color: "#fff", padding: "10px 24px", borderRadius: 10, cursor: "pointer" }}>← Go Back</button>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "#0f172a", fontFamily: "Inter, sans-serif" }}>
      {/* Top bar */}
      <div style={{ background: "#1e293b", borderBottom: "1px solid rgba(255,255,255,0.08)", padding: "12px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <button onClick={() => router.push("/learn")}
            style={{ background: "rgba(255,255,255,0.08)", border: "none", color: "rgba(255,255,255,0.7)", padding: "8px 16px", borderRadius: 8, cursor: "pointer", fontSize: 13 }}>
            ← Exit
          </button>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#fff" }}>{cls.title}</div>
            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.45)" }}>Live Class</div>
          </div>
        </div>
        {cls.status === "live" && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(239,68,68,0.2)", border: "1px solid rgba(239,68,68,0.4)", padding: "6px 14px", borderRadius: 999 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#ef4444", display: "inline-block", animation: "pulse 1s infinite" }} />
            <span style={{ fontSize: 13, color: "#fca5a5", fontWeight: 700 }}>LIVE</span>
          </div>
        )}
        <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}`}</style>
      </div>

      {/* Video player */}
      <div style={{ background: "#000", aspectRatio: "16/9", maxHeight: "70vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {cls.status === "live" && cls.playback_url ? (
          <video src={cls.playback_url} autoPlay controls style={{ width: "100%", height: "100%" }} />
        ) : cls.status === "scheduled" ? (
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 64, marginBottom: 20 }}>⏰</div>
            <h2 style={{ fontSize: 24, fontWeight: 800, color: "#fff", marginBottom: 10 }}>Class Not Started Yet</h2>
            <p style={{ fontSize: 15, color: "rgba(255,255,255,0.5)" }}>
              Scheduled for {new Date(cls.scheduled_at).toLocaleString("en-IN")}
            </p>
          </div>
        ) : cls.recording_url ? (
          <video src={cls.recording_url} controls style={{ width: "100%", height: "100%" }} />
        ) : (
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
            <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 16 }}>Class has ended. Recording will be available soon.</p>
          </div>
        )}
      </div>

      {/* Class info */}
      <div style={{ maxWidth: 900, margin: "0 auto", padding: 32 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: "#fff", marginBottom: 8 }}>{cls.title}</h1>
        <div style={{ display: "flex", gap: 20, fontSize: 14, color: "rgba(255,255,255,0.5)", marginBottom: 16 }}>
          <span>📅 {new Date(cls.scheduled_at).toLocaleString("en-IN")}</span>
          <span>⏱ {cls.duration_minutes} min</span>
        </div>
        {cls.description && <p style={{ fontSize: 15, color: "rgba(255,255,255,0.6)", lineHeight: 1.7 }}>{cls.description}</p>}
      </div>
    </div>
  );
}
