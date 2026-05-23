"use client";
import { useEffect, useRef, useState } from "react";

interface Props {
  videoId:  string;
  isDemo?:  boolean;
  title?:   string;
  onEnded?: () => void;
}

export default function VideoPlayer({ videoId, isDemo = false, title, onEnded }: Props) {
  const iframeRef           = useRef<HTMLIFrameElement>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(isDemo ? 600 : null);
  const [expired,  setExpired]  = useState(false);

  const libraryId = process.env.NEXT_PUBLIC_BUNNY_LIBRARY_ID;
  const embedUrl  = `https://iframe.mediadelivery.net/embed/${libraryId}/${videoId}?autoplay=false&loop=false&muted=false&preload=true&responsive=true`;

  // Demo 10-min countdown
  useEffect(() => {
    if (!isDemo) return;
    const interval = setInterval(() => {
      setTimeLeft(t => {
        if (t === null || t <= 1) {
          clearInterval(interval);
          setExpired(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isDemo]);

  if (expired) return (
    <div style={{ aspectRatio: "16/9", background: "linear-gradient(135deg,#0f172a,#1e293b)", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 12, border: "1px solid rgba(99,102,241,0.3)" }}>
      <div style={{ textAlign: "center", padding: 32 }}>
        <div style={{ fontSize: 52, marginBottom: 16 }}>🎬</div>
        <h3 style={{ fontSize: 20, fontWeight: 800, color: "#fff", marginBottom: 8 }}>Demo Ended</h3>
        <p style={{ fontSize: 14, color: "rgba(226,232,240,0.6)", marginBottom: 24, lineHeight: 1.6 }}>
          10-minute free preview has ended.<br />Purchase to watch the full course.
        </p>
        <button
          onClick={() => window.history.back()}
          style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", color: "#fff", padding: "12px 28px", borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
          Buy Full Course →
        </button>
      </div>
    </div>
  );

  if (!libraryId || !videoId) return (
    <div style={{ aspectRatio: "16/9", background: "#0f172a", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 12 }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>🎥</div>
        <p style={{ color: "rgba(226,232,240,0.5)", fontSize: 14 }}>
          {!libraryId ? "Bunny.net not configured" : "No video available"}
        </p>
      </div>
    </div>
  );

  return (
    <div style={{ position: "relative", borderRadius: 12, overflow: "hidden", background: "#000" }}>
      {/* Demo timer badge */}
      {isDemo && timeLeft !== null && !expired && (
        <div style={{ position: "absolute", top: 12, right: 12, zIndex: 10, background: "rgba(0,0,0,0.85)", border: "1px solid rgba(239,68,68,0.5)", borderRadius: 999, padding: "6px 14px", display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#ef4444", display: "inline-block", animation: "pulse 1s infinite" }} />
          <span style={{ fontSize: 13, color: "#fff", fontWeight: 600, fontFamily: "monospace" }}>
            Demo: {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, "0")}
          </span>
        </div>
      )}

      {/* Bunny.net iframe player */}
      <div style={{ position: "relative", paddingTop: "56.25%" }}>
        <iframe
          ref={iframeRef}
          src={embedUrl}
          style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: "none" }}
          allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          onContextMenu={e => e.preventDefault()}
        />
      </div>

      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}`}</style>
    </div>
  );
}