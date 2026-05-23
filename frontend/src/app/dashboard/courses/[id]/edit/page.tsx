"use client";
import { useEffect, useState, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import api from "@/lib/api";
import VideoUploader from "@/components/VideoUploader";
import { toast } from "react-hot-toast";

/* ---------- Strong Typing ---------- */
interface Lesson {
  id: string;
  title: string;
  type: "video" | "pdf" | "quiz" | "live_class";
  video_url?: string;
  duration_seconds?: number;
  order_index?: number;
  is_free_preview?: boolean;
}

interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
}

interface Course {
  id: string;
  title: string;
  description: string;
  is_published: boolean;
  modules: Module[];
}

export default function CourseEditPage() {
  const params = useParams();
  const courseId = String(params.id);
  const router = useRouter();

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [modules, setModules] = useState<Module[]>([]);

  // Module adding
  const [newMod, setNewMod] = useState("");
  const [addingMod, setAddingMod] = useState(false);

  // Lesson form
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [newLesson, setNewLesson] = useState({
    title: "",
    type: "video" as Lesson["type"],
    video_url: "",
    duration_minutes: "",
  });
  const [isFreePreview, setIsFreePreview] = useState(false);
  const [addingLesson, setAddingLesson] = useState(false);

  // ✅ Per‑module upload state (no more global conflict)
  const [uploadingModuleId, setUploadingModuleId] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  // ✅ Abort controller for cancelling uploads
  const uploadControllerRef = useRef<AbortController | null>(null);

  // Module collapse
  const [collapsedModules, setCollapsedModules] = useState<Set<string>>(
    new Set()
  );

  useEffect(() => {
    api
      .get(`/api/courses/${courseId}`)
      .then((r) => {
        const c = r.data.course;
        setCourse(c);
        setModules(c.modules || []);
      })
      .catch((err) => {
        console.error(err);
        toast.error("Failed to load course");
      })
      .finally(() => setLoading(false));
  }, [courseId]);

  /* ---------- Module actions ---------- */
  const addModule = async () => {
    if (!newMod.trim()) return;
    if (addingMod) return;            // ✅ prevent double submission
    setAddingMod(true);
    try {
      const res = await api.post(`/api/courses/${courseId}/modules`, {
        title: newMod.trim(),
        order_index: modules.length,
      });
      const mod: Module = { ...res.data.module, lessons: [] };
      setModules((m) => [...m, mod]);
      setNewMod("");
      toast.success("Module added!");
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to add module");
    } finally {
      setAddingMod(false);
    }
  };

  /* ---------- Lesson actions ---------- */
  const addLesson = async (moduleId: string) => {
    if (!newLesson.title.trim()) return;
    if (addingLesson) return;         // ✅ prevent double submission

    // ✅ Better video validation
    if (
      newLesson.type === "video" &&
      !newLesson.video_url.trim()
    ) {
      toast.error("Please upload or enter a Bunny video ID");
      return;
    }

    setAddingLesson(true);
    try {
      const mod = modules.find((m) => m.id === moduleId);
      const orderIndex = mod?.lessons.length ?? 0;

      const rawMinutes = Number(newLesson.duration_minutes);
      const durationSeconds =
        !isNaN(rawMinutes) && rawMinutes > 0 ? rawMinutes * 60 : null;

      const payload = {
        title: newLesson.title.trim(),          // ✅ trim spaces
        type: newLesson.type,
        video_url: newLesson.video_url.trim(), // ✅ trim spaces
        order_index: orderIndex,
        duration_seconds: durationSeconds,
        is_free_preview: isFreePreview,
      };

      const res = await api.post(
        `/api/courses/modules/${moduleId}/lessons`,
        payload
      );

      const newLessonData: Lesson = res.data.lesson;

      setModules((m) =>
        m.map((mod) =>
          mod.id === moduleId
            ? { ...mod, lessons: [...mod.lessons, newLessonData] }
            : mod
        )
      );

      // Reset form, close panel, clear upload state
      setNewLesson({
        title: "",
        type: "video",
        video_url: "",
        duration_minutes: "",
      });
      setIsFreePreview(false);
      setActiveModule(null);
      setUploadingModuleId(null);
      setUploadProgress(null);

      // Auto expand module so new lesson is visible
      setCollapsedModules((prev) => {
        const next = new Set(prev);
        next.delete(moduleId);
        return next;
      });

      toast.success("Lesson added!");
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to add lesson");

      // ✅ If upload succeeded but lesson creation failed, orphan video remains.
      //    TODO: Backend cleanup endpoint to delete the uploaded video.
    } finally {
      setAddingLesson(false);
    }
  };

  /* ---------- Upload handlers ---------- */
  const handleVideoUploadStart = (moduleId: string) => {
    // Create a fresh abort controller
    const controller = new AbortController();
    uploadControllerRef.current = controller;
    setUploadingModuleId(moduleId);
    setUploadProgress(0);
    // Pass controller.signal to uploader if supported
    return controller.signal;
  };

  const handleVideoUploadProgress = (pct: number) => {
    setUploadProgress(pct);
  };

  const handleVideoUploadComplete = (videoId: string) => {
    setNewLesson((l) => ({ ...l, video_url: videoId }));
    setUploadingModuleId(null);
    setUploadProgress(null);
    uploadControllerRef.current = null;
    toast.success("Video uploaded!");
  };

  const handleVideoUploadError = (err: any) => {
    setUploadingModuleId(null);
    setUploadProgress(null);
    uploadControllerRef.current = null;
    toast.error("Upload failed");
  };

  // ✅ Cancel upload (also called when user cancels the lesson form)
  const cancelUpload = () => {
    if (uploadControllerRef.current) {
      uploadControllerRef.current.abort();
      uploadControllerRef.current = null;
    }
    setUploadingModuleId(null);
    setUploadProgress(null);
  };

  const publishCourse = async () => {
    try {
      await api.patch(`/api/courses/${courseId}`, {
        is_published: !course?.is_published,
      });
      setCourse((c) => c && { ...c, is_published: !c.is_published });
      toast.success(
        `Course ${course?.is_published ? "unpublished" : "published"}!`
      );
    } catch (err: any) {
      toast.error("Failed to update publish status");
    }
  };

  /* ---------- Helpers ---------- */
  const toggleModuleCollapse = (modId: string) => {
    setCollapsedModules((prev) => {
      const next = new Set(prev);
      if (next.has(modId)) next.delete(modId);
      else next.add(modId);
      return next;
    });
  };

  const inp: React.CSSProperties = {
    width: "100%",
    padding: "10px 14px",
    borderRadius: 10,
    border: "1px solid #e2e8f0",
    background: "#f8fafc",
    color: "#1e293b",
    fontSize: 14,
    outline: "none",
    fontFamily: "Inter, sans-serif",
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: 80 }}>
        <div
          style={{
            width: 36,
            height: 36,
            border: "3px solid #e0e7ff",
            borderTop: "3px solid #6366f1",
            borderRadius: "50%",
            animation: "spin 0.8s linear infinite",
          }}
        />
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 900, margin: "0 auto" }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 32,
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        <div>
          <button
            onClick={() => router.push("/dashboard/courses")}
            style={{
              background: "none",
              border: "none",
              color: "#6366f1",
              fontSize: 14,
              fontWeight: 600,
              cursor: "pointer",
              marginBottom: 8,
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            ← Back to Courses
          </button>
          <h2 style={{ fontSize: 24, fontWeight: 800, color: "#1e293b" }}>
            {course?.title}
          </h2>
          <p style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>
            Add modules and lessons to your course
          </p>
        </div>
        <button
          onClick={publishCourse}
          style={{
            padding: "11px 22px",
            borderRadius: 12,
            border: course?.is_published ? "1px solid #fecaca" : "none",
            background: course?.is_published
              ? "#fef2f2"
              : "linear-gradient(135deg,#10b981,#059669)",
            color: course?.is_published ? "#ef4444" : "#fff",
            fontSize: 14,
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          {course?.is_published ? "⬇️ Unpublish" : "🚀 Publish Course"}
        </button>
      </div>

      {/* Course info card */}
      <div
        style={{
          background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
          borderRadius: 20,
          padding: 24,
          marginBottom: 28,
          color: "#fff",
        }}
      >
        {/* ... (same as before) */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 16,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 12,
                opacity: 0.7,
                marginBottom: 4,
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Course Status
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  background: course?.is_published ? "#34d399" : "#fbbf24",
                  display: "inline-block",
                }}
              />
              <span style={{ fontSize: 16, fontWeight: 700 }}>
                {course?.is_published
                  ? "Published — Live on marketplace"
                  : "Draft — Not visible to students"}
              </span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 24 }}>
            {[
              { label: "Modules", val: modules.length },
              {
                label: "Lessons",
                val: modules.reduce(
                  (a, m) => a + (m.lessons?.length || 0),
                  0
                ),
              },
            ].map((s, i) => (
              <div key={i} style={{ textAlign: "center" }}>
                <div style={{ fontSize: 24, fontWeight: 800 }}>{s.val}</div>
                <div style={{ fontSize: 12, opacity: 0.7 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Module */}
      <div
        style={{
          background: "#fff",
          border: "1px solid #e2e8f0",
          borderRadius: 20,
          padding: 24,
          marginBottom: 24,
          boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
        }}
      >
        <h3
          style={{
            fontSize: 17,
            fontWeight: 700,
            color: "#1e293b",
            marginBottom: 16,
          }}
        >
          Add Module
        </h3>
        <div style={{ display: "flex", gap: 12 }}>
          <input
            placeholder="e.g. Chapter 1: Introduction to Mechanics"
            value={newMod}
            onChange={(e) => setNewMod(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addModule()}
            style={{ ...inp, flex: 1 }}
            onFocus={(e) => (e.currentTarget.style.borderColor = "#6366f1")}
            onBlur={(e) => (e.currentTarget.style.borderColor = "#e2e8f0")}
          />
          <button
            onClick={addModule}
            disabled={addingMod || !newMod.trim()}
            style={{
              padding: "10px 22px",
              borderRadius: 10,
              border: "none",
              background:
                addingMod || !newMod.trim()
                  ? "rgba(99,102,241,0.4)"
                  : "linear-gradient(135deg,#6366f1,#8b5cf6)",
              color: "#fff",
              fontSize: 14,
              fontWeight: 700,
              cursor: addingMod || !newMod.trim() ? "not-allowed" : "pointer",
              whiteSpace: "nowrap",
            }}
          >
            {addingMod ? "Adding..." : "+ Add Module"}
          </button>
        </div>
      </div>

      {/* Modules list */}
      {modules.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "60px 0",
            background: "#fff",
            borderRadius: 20,
            border: "1px solid #e2e8f0",
          }}
        >
          <div style={{ fontSize: 48, marginBottom: 14 }}>📁</div>
          <h3
            style={{
              fontSize: 18,
              fontWeight: 700,
              color: "#1e293b",
              marginBottom: 6,
            }}
          >
            No modules yet
          </h3>
          <p style={{ fontSize: 14, color: "#94a3b8" }}>
            Add your first module to start building the curriculum
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {modules.map((mod) => {
            const isCollapsed = collapsedModules.has(mod.id);
            const isFormOpen = activeModule === mod.id;
            const isThisModuleUploading = uploadingModuleId === mod.id;

            return (
              <div
                key={mod.id}
                style={{
                  background: "#fff",
                  border: "1px solid #e2e8f0",
                  borderRadius: 20,
                  overflow: "hidden",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                }}
              >
                {/* Module header */}
                <div
                  onClick={() => toggleModuleCollapse(mod.id)}
                  style={{
                    padding: "16px 24px",
                    background: "#f8fafc",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    borderBottom: isCollapsed ? "none" : "1px solid #f1f5f9",
                    cursor: "pointer",
                    userSelect: "none",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ fontSize: 18, transition: "transform 0.2s" }}>
                      {isCollapsed ? "📁" : "📂"}
                    </span>
                    <span
                      style={{
                        fontSize: 15,
                        fontWeight: 700,
                        color: "#1e293b",
                      }}
                    >
                      {mod.title}
                    </span>
                    <span
                      style={{
                        fontSize: 12,
                        background: "#eef2ff",
                        color: "#6366f1",
                        padding: "3px 10px",
                        borderRadius: 999,
                        fontWeight: 600,
                      }}
                    >
                      {mod.lessons?.length || 0} lessons
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (activeModule === mod.id) {
                          cancelUpload();           // ✅ abort upload if cancelling form
                          setActiveModule(null);
                        } else {
                          setActiveModule(mod.id);
                          // Reset form when switching modules
                          setNewLesson({
                            title: "",
                            type: "video",
                            video_url: "",
                            duration_minutes: "",
                          });
                          setIsFreePreview(false);
                          setUploadingModuleId(null);
                          setUploadProgress(null);
                        }
                      }}
                      style={{
                        padding: "7px 16px",
                        borderRadius: 9,
                        border: "1px solid #c7d2fe",
                        background: "#eef2ff",
                        color: "#6366f1",
                        fontSize: 13,
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      + Add Lesson
                    </button>
                    <span
                      style={{
                        fontSize: 16,
                        color: "#94a3b8",
                        display: "flex",
                        alignItems: "center",
                      }}
                    >
                      {isCollapsed ? "▶" : "▼"}
                    </span>
                  </div>
                </div>

                {/* Lessons */}
                {!isCollapsed && (
                  <>
                    {mod.lessons?.map((lesson) => (
                      <div
                        key={lesson.id}
                        style={{
                          padding: "12px 24px",
                          borderBottom: "1px solid #f8fafc",
                          display: "flex",
                          alignItems: "center",
                          gap: 14,
                        }}
                      >
                        <span style={{ fontSize: 18, flexShrink: 0 }}>
                          {lesson.type === "video"
                            ? "🎥"
                            : lesson.type === "pdf"
                            ? "📄"
                            : lesson.type === "live_class"
                            ? "📡"
                            : "📝"}
                        </span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div
                            style={{
                              fontSize: 14,
                              fontWeight: 600,
                              color: "#1e293b",
                            }}
                          >
                            {lesson.title}
                          </div>
                          {lesson.video_url && (
                            <div
                              style={{
                                fontSize: 12,
                                color: "#94a3b8",
                                marginTop: 2,
                                wordBreak: "break-all",
                                overflowWrap: "break-word",
                              }}
                            >
                              {lesson.video_url}
                            </div>
                          )}
                        </div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                          }}
                        >
                          <span
                            style={{
                              fontSize: 11,
                              background: "#f1f5f9",
                              color: "#64748b",
                              padding: "3px 9px",
                              borderRadius: 999,
                              fontWeight: 600,
                              textTransform: "capitalize",
                            }}
                          >
                            {lesson.type}
                          </span>
                          {lesson.is_free_preview && (
                            <span
                              style={{
                                fontSize: 11,
                                background: "#ecfdf5",
                                color: "#10b981",
                                padding: "3px 9px",
                                borderRadius: 999,
                                fontWeight: 700,
                                border: "1px solid #a7f3d0",
                              }}
                            >
                              Free Preview
                            </span>
                          )}
                          {lesson.duration_seconds && (
                            <span style={{ fontSize: 12, color: "#94a3b8" }}>
                              {Math.floor(lesson.duration_seconds / 60)}m
                            </span>
                          )}
                        </div>
                      </div>
                    ))}

                    {/* Add lesson form – only active module */}
                    {isFormOpen && (
                      <div
                        style={{
                          padding: 20,
                          background: "#f8fafc",
                          borderTop: "1px solid #f1f5f9",
                        }}
                      >
                        <h4
                          style={{
                            fontSize: 14,
                            fontWeight: 700,
                            color: "#1e293b",
                            marginBottom: 14,
                          }}
                        >
                          Add New Lesson to &quot;{mod.title}&quot;
                        </h4>
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 12,
                          }}
                        >
                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns: "1fr auto",
                              gap: 12,
                            }}
                          >
                            <input
                              placeholder="Lesson title"
                              value={newLesson.title}
                              onChange={(e) =>
                                setNewLesson((l) => ({
                                  ...l,
                                  title: e.target.value,
                                }))
                              }
                              style={inp}
                              onFocus={(e) =>
                                (e.currentTarget.style.borderColor = "#6366f1")
                              }
                              onBlur={(e) =>
                                (e.currentTarget.style.borderColor = "#e2e8f0")
                              }
                            />
                            <select
                              value={newLesson.type}
                              onChange={(e) =>
                                setNewLesson((l) => ({
                                  ...l,
                                  type: e.target.value as Lesson["type"],
                                }))
                              }
                              style={{
                                ...inp,
                                width: "auto",
                                minWidth: 120,
                                background: "#fff",
                              }}
                            >
                              <option value="video">🎥 Video</option>
                              <option value="pdf">📄 PDF</option>
                              <option value="live_class">📡 Live Class</option>
                              <option value="quiz">📝 Quiz</option>
                            </select>
                          </div>

                          <input
                            placeholder={
                              newLesson.type === "video"
                                ? "Paste Bunny video ID or upload below"
                                : newLesson.type === "pdf"
                                ? "PDF URL"
                                : "Stream URL (from Bunny live)"
                            }
                            value={newLesson.video_url}
                            onChange={(e) =>
                              setNewLesson((l) => ({
                                ...l,
                                video_url: e.target.value,
                              }))
                            }
                            style={inp}
                            onFocus={(e) =>
                              (e.currentTarget.style.borderColor = "#6366f1")
                            }
                            onBlur={(e) =>
                              (e.currentTarget.style.borderColor = "#e2e8f0")
                            }
                          />

                          {newLesson.type === "video" && (
                            <div style={{ marginTop: 8 }}>
                              <p
                                style={{
                                  fontSize: 12,
                                  color: "#94a3b8",
                                  marginBottom: 8,
                                }}
                              >
                                Or upload directly:
                              </p>
                              {/* ✅ Abortable video uploader */}
                              <VideoUploader
                                lessonTitle={newLesson.title}
                                // Pass signal if uploader supports fetch/axios with signal
                                signal={
                                  uploadControllerRef.current?.signal
                                }
                                onUploadStart={() => {
                                  handleVideoUploadStart(mod.id);
                                  // If uploader doesn't use signal, we still set state
                                  setUploadingModuleId(mod.id);
                                  setUploadProgress(0);
                                }}
                                onProgress={(pct: number) =>
                                  handleVideoUploadProgress(pct)
                                }
                                onUploadComplete={(videoId: string) =>
                                  handleVideoUploadComplete(videoId)
                                }
                                onError={(err: any) =>
                                  handleVideoUploadError(err)
                                }
                              />
                              {isThisModuleUploading && uploadProgress !== null && (
                                <div
                                  style={{
                                    marginTop: 8,
                                    width: "100%",
                                    background: "#e2e8f0",
                                    borderRadius: 6,
                                    height: 6,
                                  }}
                                >
                                  <div
                                    style={{
                                      width: `${uploadProgress}%`,
                                      height: "100%",
                                      background: "#6366f1",
                                      borderRadius: 6,
                                      transition: "width 0.2s",
                                    }}
                                  />
                                </div>
                              )}
                            </div>
                          )}

                          {/* Free Preview Toggle */}
                          <label
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 8,
                              fontSize: 13,
                              color: "#374151",
                              cursor: "pointer",
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={isFreePreview}
                              onChange={(e) =>
                                setIsFreePreview(e.target.checked)
                              }
                              style={{ width: 16, height: 16 }}
                            />
                            <span>Make this lesson free for preview</span>
                          </label>

                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns: "1fr 1fr",
                              gap: 12,
                            }}
                          >
                            <input
                              type="number"
                              placeholder="Duration (minutes)"
                              value={newLesson.duration_minutes}
                              onChange={(e) =>
                                setNewLesson((l) => ({
                                  ...l,
                                  duration_minutes: e.target.value,
                                }))
                              }
                              min={1}                    // ✅ valid duration range
                              max={1440}
                              step={1}
                              style={inp}
                              onFocus={(e) =>
                                (e.currentTarget.style.borderColor = "#6366f1")
                              }
                              onBlur={(e) =>
                                (e.currentTarget.style.borderColor = "#e2e8f0")
                              }
                            />
                            <div style={{ display: "flex", gap: 10 }}>
                              <button
                                type="button"
                                onClick={() => {
                                  cancelUpload();     // ✅ abort any running upload
                                  setActiveModule(null);
                                }}
                                style={{
                                  flex: 1,
                                  padding: "10px 0",
                                  borderRadius: 10,
                                  border: "1px solid #e2e8f0",
                                  background: "#fff",
                                  color: "#64748b",
                                  fontSize: 13,
                                  fontWeight: 600,
                                  cursor: "pointer",
                                }}
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => addLesson(mod.id)}
                                disabled={
                                  addingLesson ||
                                  isThisModuleUploading ||   // ✅ per‑module disable
                                  !newLesson.title.trim()
                                }
                                style={{
                                  flex: 1,
                                  padding: "10px 0",
                                  borderRadius: 10,
                                  border: "none",
                                  background:
                                    addingLesson ||
                                    isThisModuleUploading ||
                                    !newLesson.title.trim()
                                      ? "rgba(99,102,241,0.4)"
                                      : "linear-gradient(135deg,#6366f1,#8b5cf6)",
                                  color: "#fff",
                                  fontSize: 13,
                                  fontWeight: 700,
                                  cursor:
                                    addingLesson ||
                                    isThisModuleUploading ||
                                    !newLesson.title.trim()
                                      ? "not-allowed"
                                      : "pointer",
                                }}
                              >
                                {addingLesson
                                  ? "Adding..."
                                  : isThisModuleUploading
                                  ? "Uploading..."
                                  : "Add Lesson"}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}