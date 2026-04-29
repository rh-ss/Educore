"use client";
import { useState, useRef } from "react";
import api from "@/lib/api";

interface VideoUploaderProps {
  onUploadComplete: (videoId: string, playUrl: string) => void;
  lessonTitle?:     string;
}

export default function VideoUploader({ onUploadComplete, lessonTitle }: VideoUploaderProps) {
  const fileRef    = useRef<HTMLInputElement>(null);
  const [stage,    setStage]    = useState<"idle"|"uploading"|"processing"|"done">("idle");
  const [progress, setProgress] = useState(0);
  const [error,    setError]    = useState<string | null>(null);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("video/")) {
      setError("Please select a video file");
      return;
    }
    if (file.size > 5 * 1024 * 1024 * 1024) { // 5GB limit
      setError("File too large. Maximum 5GB.");
      return;
    }

    setStage("uploading");
    setError(null);

    try {
      // Get upload URL from our backend
      const urlRes = await api.post("/api/video/upload-url", {
        title: lessonTitle || file.name.replace(/\.[^/.]+$/, ""),
      });

      const { videoId, uploadUrl, apiKey } = urlRes.data;

      // Upload directly to Bunny.net using XMLHttpRequest for progress
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) {
            setProgress(Math.round((e.loaded / e.total) * 100));
          }
        };

        xhr.onload = () => {
          if (xhr.status === 200 || xhr.status === 201) resolve();
          else reject(new Error(`Upload failed: ${xhr.status}`));
        };

        xhr.onerror  = () => reject(new Error("Upload failed"));
        xhr.onabort  = () => reject(new Error("Upload cancelled"));

        xhr.open("PUT", uploadUrl);
        xhr.setRequestHeader("AccessKey", apiKey);
        xhr.setRequestHeader("Content-Type", "application/octet-stream");
        xhr.send(file);
      });

      setStage("processing");
      setProgress(100);

      // Poll for processing completion
      let attempts = 0;
      const pollInterval = setInterval(async () => {
        try {
          const statusRes = await api.get(`/api/video/${videoId}/status`);
          if (statusRes.data.status === "ready") {
            clearInterval(pollInterval);
            setStage("done");
            onUploadComplete(videoId, statusRes.data.playUrl);
          }
          attempts++;
          if (attempts > 60) { // 5 min timeout
            clearInterval(pollInterval);
            setError("Processing timeout. Please try again.");
            setStage("idle");
          }
        } catch {
          clearInterval(pollInterval);
        }
      }, 5000);

    } catch (err: any) {
      setError(err.message || "Upload failed");
      setStage("idle");
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  if (stage === "done") return (
    <div style={{ padding: 24, borderRadius: 16, background: "#ecfdf5", border: "2px solid #a7f3d0", textAlign: "center" }}>
      <div style={{ fontSize: 36, marginBottom: 8 }}>✅</div>
      <div style={{ fontSize: 15, fontWeight: 700, color: "#059669" }}>Video uploaded successfully!</div>
      <div style={{ fontSize: 13, color: "#10b981", marginTop: 4 }}>Processing complete. Video is ready to stream.</div>
    </div>
  );

  return (
    <div>
      <div
        onDrop={onDrop}
        onDragOver={e => e.preventDefault()}
        onClick={() => stage === "idle" && fileRef.current?.click()}
        style={{
          border: `2px dashed ${stage === "idle" ? "#c7d2fe" : "#6366f1"}`,
          borderRadius: 16, padding: 40, textAlign: "center",
          background: stage === "idle" ? "#f8fafc" : "#eef2ff",
          cursor: stage === "idle" ? "pointer" : "default",
          transition: "all 0.2s",
        }}
      >
        <input ref={fileRef} type="file" accept="video/*" style={{ display: "none" }}
          onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />

        {stage === "idle" && (
          <>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🎬</div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1e293b", marginBottom: 8 }}>
              Upload Video Lecture
            </h3>
            <p style={{ fontSize: 14, color: "#64748b", marginBottom: 4 }}>
              Drag & drop or click to browse
            </p>
            <p style={{ fontSize: 12, color: "#94a3b8" }}>
              MP4, MOV, AVI, MKV · Max 5GB · Powered by Bunny.net
            </p>
          </>
        )}

        {stage === "uploading" && (
          <div>
            <div style={{ fontSize: 36, marginBottom: 16 }}>⬆️</div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1e293b", marginBottom: 12 }}>
              Uploading... {progress}%
            </h3>
            <div style={{ height: 8, background: "#e2e8f0", borderRadius: 4, overflow: "hidden" }}>
              <div style={{ height: "100%", background: "linear-gradient(90deg,#6366f1,#8b5cf6)", borderRadius: 4, width: `${progress}%`, transition: "width 0.3s" }} />
            </div>
            <p style={{ fontSize: 12, color: "#94a3b8", marginTop: 8 }}>
              Do not close this page while uploading
            </p>
          </div>
        )}

        {stage === "processing" && (
          <div>
            <div style={{ width: 40, height: 40, border: "3px solid rgba(99,102,241,0.3)", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 16px" }} />
            <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1e293b", marginBottom: 8 }}>
              Processing video...
            </h3>
            <p style={{ fontSize: 13, color: "#64748b" }}>
              Bunny.net is transcoding your video for all devices. This takes 2-5 minutes.
            </p>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          </div>
        )}
      </div>

      {error && (
        <div style={{ marginTop: 12, padding: "10px 14px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, fontSize: 13, color: "#ef4444" }}>
          ⚠️ {error}
        </div>
      )}
    </div>
  );
}