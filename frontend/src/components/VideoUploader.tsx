"use client";
import { useState, useRef } from "react";

interface Props {
  onUploadComplete: (videoId: string) => void;
  lessonTitle?:     string;
  signal?:          AbortSignal;
  onUploadStart?:   () => void;
  onProgress?:      (pct: number) => void;
  onError?:         (err: any) => void;
}

export default function VideoUploader({
  onUploadComplete,
  lessonTitle,
  signal,
  onUploadStart,
  onProgress,
  onError,
}: Props) {
  const fileRef             = useRef<HTMLInputElement>(null);
  const [stage,    setStage]    = useState<"idle"|"uploading"|"processing"|"done">("idle");
  const [progress, setProgress] = useState(0);
  const [error,    setError]    = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const upload = async (file: File) => {
    if (!file.type.startsWith("video/")) { setError("Please select a video file"); return; }
    if (file.size > 5 * 1024 * 1024 * 1024) { setError("File too large. Max 5GB."); return; }

    // Check if already aborted before starting
    if (signal?.aborted) {
      setError("Upload cancelled");
      setStage("idle");
      return;
    }

    setStage("uploading");
    onUploadStart?.();
    setError(null);
    setProgress(0);

    try {
      // Step 1: Get upload URL from backend
      const res = await fetch("/api/video/upload-url", {
        method:  "POST",
        headers: {
          "Content-Type":  "application/json",
          "Authorization": `Bearer ${localStorage.getItem("accessToken")}`,
        },
        body: JSON.stringify({ title: lessonTitle || file.name }),
      });

      if (!res.ok) throw new Error("Failed to get upload URL");
      const { videoId, uploadUrl, apiKey } = await res.json();

      // Step 2: Upload directly to Bunny.net with abort support
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        // Wire up abort signal if provided
        const onAbort = () => xhr.abort();
        signal?.addEventListener("abort", onAbort, { once: true });

        xhr.upload.onprogress = e => {
          if (e.lengthComputable) {
            const pct = Math.round((e.loaded / e.total) * 100);
            setProgress(pct);
            onProgress?.(pct);          // <-- callback wired here
          }
        };

        xhr.onload = () => {
          if (xhr.status < 300) {
            resolve();
          } else {
            reject(new Error(`Upload failed: ${xhr.status}`));
          }
        };

        xhr.onerror = () => reject(new Error("Upload failed"));
        xhr.onabort = () => reject(new Error("Upload cancelled"));

        xhr.open("PUT", uploadUrl);
        xhr.setRequestHeader("AccessKey", apiKey);
        xhr.send(file);

        // Cleanup abort listener when promise settles
        const cleanup = () => signal?.removeEventListener("abort", onAbort);
        resolve.toString(); // dummy usage; we need to wrap cleanup around resolve/reject
        // Instead, we wrap in finally block after promise
        const originalResolve = resolve;
        const originalReject = reject;
        resolve = (value: void | PromiseLike<void>) => {
          cleanup();
          originalResolve(value);
        };
        reject = (reason?: any) => {
          cleanup();
          originalReject(reason);
        };
      });

      setStage("processing");

      // Step 3: Poll for processing
      let attempts = 0;
      const poll = setInterval(async () => {
        try {
          const statusRes = await fetch(`/api/video/${videoId}/status`, {
            headers: { "Authorization": `Bearer ${localStorage.getItem("accessToken")}` },
          });
          const { status } = await statusRes.json();
          if (status === "ready") {
            clearInterval(poll);
            setStage("done");
            onUploadComplete(videoId);
          }
        } catch { /* keep polling */ }
        if (++attempts > 60) { clearInterval(poll); setError("Processing timeout. Try again."); setStage("idle"); }
      }, 5000);

    } catch (err: any) {
      setError(err.message || "Upload failed");
      onError?.(err);          // <-- callback wired here
      setStage("idle");
    }
  };

  if (stage === "done") return (
    <div style={{ padding: 24, borderRadius: 16, background: "#ecfdf5", border: "2px solid #a7f3d0", textAlign: "center" }}>
      <div style={{ fontSize: 36, marginBottom: 8 }}>✅</div>
      <div style={{ fontSize: 15, fontWeight: 700, color: "#059669" }}>Video uploaded successfully!</div>
      <div style={{ fontSize: 13, color: "#10b981", marginTop: 4 }}>Processing complete — ready to stream</div>
    </div>
  );

  return (
    <div>
      <div
        onDrop={e => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files[0]; if (f) upload(f); }}
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onClick={() => stage === "idle" && fileRef.current?.click()}
        style={{
          border: `2px dashed ${dragOver ? "#6366f1" : stage === "idle" ? "#c7d2fe" : "#6366f1"}`,
          borderRadius: 16, padding: 40, textAlign: "center",
          background: dragOver ? "#eef2ff" : stage === "idle" ? "#f8fafc" : "#eef2ff",
          cursor: stage === "idle" ? "pointer" : "default",
          transition: "all 0.2s",
        }}
      >
        <input ref={fileRef} type="file" accept="video/*" style={{ display: "none" }}
          onChange={e => e.target.files?.[0] && upload(e.target.files[0])} />

        {stage === "idle" && <>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🎬</div>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1e293b", marginBottom: 8 }}>Upload Video Lecture</h3>
          <p style={{ fontSize: 14, color: "#64748b", marginBottom: 4 }}>Drag & drop or click to browse</p>
          <p style={{ fontSize: 12, color: "#94a3b8" }}>MP4, MOV, AVI · Max 5GB · Powered by Bunny.net</p>
        </>}

        {stage === "uploading" && <>
          <div style={{ fontSize: 36, marginBottom: 16 }}>⬆️</div>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1e293b", marginBottom: 12 }}>Uploading... {progress}%</h3>
          <div style={{ height: 8, background: "#e2e8f0", borderRadius: 4, overflow: "hidden", maxWidth: 400, margin: "0 auto" }}>
            <div style={{ height: "100%", background: "linear-gradient(90deg,#6366f1,#8b5cf6)", borderRadius: 4, width: `${progress}%`, transition: "width 0.3s" }} />
          </div>
          <p style={{ fontSize: 12, color: "#94a3b8", marginTop: 10 }}>Do not close this page</p>
        </>}

        {stage === "processing" && <>
          <div style={{ width: 40, height: 40, border: "3px solid rgba(99,102,241,0.3)", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 16px" }} />
          <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1e293b", marginBottom: 8 }}>Processing video...</h3>
          <p style={{ fontSize: 13, color: "#64748b" }}>Bunny.net is transcoding. This takes 2-5 minutes.</p>
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </>}
      </div>

      {error && (
        <div style={{ marginTop: 12, padding: "10px 14px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, fontSize: 13, color: "#ef4444" }}>
          ⚠️ {error}
        </div>
      )}
    </div>
  );
}