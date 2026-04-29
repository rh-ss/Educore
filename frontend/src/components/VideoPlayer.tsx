"use client";
import { useEffect, useRef, useState } from "react";
import api from "@/lib/api";

interface VideoPlayerProps {
  videoId:   string;
  isDemo?:   boolean;
  title?:    string;
  onEnded?:  () => void;
}

export default function VideoPlayer({
  videoId, isDemo = false, title, onEnded,
}: VideoPlayerProps) {
  const videoRef  = useRef<HTMLVideoElement>(null);
  const [url,     setUrl]     = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(isDemo ? 600 : null);

  useEffect(() => {
    const fetchUrl = async () => {
      try {
        const res = await api.get(`/api/video/${videoId}/play${isDemo ? "?demo=true" : ""}`);
        setUrl(res.data.playUrl);
      } catch {
        setError("Failed to load video. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchUrl();
  }, [videoId, isDemo]);

  // Demo timer countdown
  useEffect(() => {
    if (!isDemo || !url) return;
    const interval = setInterval(() => {
      setTimeLeft(t => {
        if (t === null || t <= 0) {
          clearInterval(interval);
          if (videoRef.current) videoRef.current.pause();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isDemo, url]);

  if (loading) return (
    <div style={{ aspectRatio: "16/9", background: "#000", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 12 }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ width: 40, height: 40, border: "3px solid rgba(99,102,241,0.3)", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 12px" }} />
        <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 14 }}>Loading video...</p>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if (error) return (
    <div style={{ aspectRatio: "16/9", background: "#0f172a", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 12, border: "1px solid rgba(239,68,68,0.3)" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>⚠️</div>
        <p style={{ color: "#f87171", fontSize: 14 }}>{error}</p>
        <button onClick={() => window.location.reload()}
          style={{ marginTop: 12, background: "#6366f1", border: "none", color: "#fff", padding: "8px 20px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
          Retry
        </button>
      </div>
    </div>
  );

  if (timeLeft === 0) return (
    <div style={{ aspectRatio: "16/9", background: "linear-gradient(135deg,#0f172a,#1e293b)", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 12, border: "1px solid rgba(99,102,241,0.3)" }}>
      <div style={{ textAlign: "center", padding: 32 }}>
        <div style={{ fontSize: 52, marginBottom: 16 }}>🎬</div>
        <h3 style={{ fontSize: 20, fontWeight: 800, color: "#fff", marginBottom: 8 }}>Demo Ended</h3>
        <p style={{ fontSize: 14, color: "rgba(226,232,240,0.6)", marginBottom: 24, lineHeight: 1.6 }}>
          You've watched the 10-minute free demo.<br/>Purchase this course to watch the full video.
        </p>
        <button
          style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", color: "#fff", padding: "13px 32px", borderRadius: 12, fontSize: 15, fontWeight: 800, cursor: "pointer" }}>
          Buy Full Course →
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ position: "relative", borderRadius: 12, overflow: "hidden", background: "#000" }}>
      {/* Demo badge */}
      {isDemo && timeLeft !== null && (
        <div style={{ position: "absolute", top: 12, right: 12, zIndex: 10, background: "rgba(0,0,0,0.8)", border: "1px solid rgba(99,102,241,0.5)", borderRadius: 999, padding: "6px 14px", display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#ef4444", display: "inline-block", animation: "pulse 1s infinite" }} />
          <span style={{ fontSize: 13, color: "#fff", fontWeight: 600 }}>
            Demo: {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, "0")}
          </span>
        </div>
      )}

      <video
        ref={videoRef}
        src={url || undefined}
        controls
        onEnded={onEnded}
        style={{ width: "100%", display: "block" }}
        controlsList="nodownload"
        onContextMenu={e => e.preventDefault()}
      />

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        video::-webkit-media-controls-panel { background: linear-gradient(to top, rgba(0,0,0,0.8), transparent); }
      `}</style>
    </div>
  );
}