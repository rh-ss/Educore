"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import api from "@/lib/api";
import DoubtSection from "@/components/DoubtSection";
import ReviewSection from "@/components/ReviewSection";
import VideoPlayer from "@/components/VideoPlayer";


interface Lesson {
  id: string;
  title: string;
  type: "video" | "pdf" | "quiz" | "live_class";
  video_url?: string;
  duration_seconds?: number;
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
  is_free: boolean;
  price: number;
  language: string;
  category: string;
  teacher?: { name: string };
  modules: Module[];
  _count?: { enrollments: number };
}

export default function WatchPage() {
  const params = useParams();
  const courseId = String(params.id);
  const router = useRouter();

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());

  useEffect(() => {
    api.get(`/api/courses/${courseId}`)
      .then((r) => {
        const c = r.data.course;
        setCourse(c);
        // First lesson of the course auto‑selected (regardless of type)
        const firstLesson = c.modules
          ?.flatMap((m: Module) => m.lessons)?.[0];
        if (firstLesson) {
          setActiveLesson(firstLesson);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [courseId]);

  const markLessonComplete = async (lessonId: string) => {
    try {
      await api.post(`/api/courses/${courseId}/progress`, { lessonId });
      setCompletedLessons((prev) => new Set(prev).add(lessonId));
    } catch (err) {
      console.error("Progress save failed:", err);
    }
  };

  const handleLessonEnded = () => {
    // Avoid duplicate API calls if already marked complete
    if (activeLesson && !completedLessons.has(activeLesson.id)) {
      markLessonComplete(activeLesson.id);
    }
  };

  const selectLesson = (lesson: Lesson) => {
    setActiveLesson(lesson);
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: 80 }}>
        <div
          style={{
            width: 40,
            height: 40,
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

  if (!course) {
    return (
      <div style={{ textAlign: "center", padding: 80 }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>😕</div>
        <h3 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b" }}>Course not found</h3>
      </div>
    );
  }

  return (
    <div>
      {/* Back button */}
      <button
        onClick={() => router.back()}
        style={{
          background: "none",
          border: "none",
          color: "#6366f1",
          fontSize: 14,
          fontWeight: 600,
          cursor: "pointer",
          marginBottom: 24,
          display: "flex",
          alignItems: "center",
          gap: 6,
        }}
      >
        ← Back to Course
      </button>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 32, alignItems: "start" }}>
        {/* Left — Video Player or Lesson content */}
        <div>
          {activeLesson?.video_url ? (
            <VideoPlayer
              videoId={activeLesson.video_url}
              isDemo={false}
              title={activeLesson.title}
              onEnded={handleLessonEnded}
            />
          ) : (
            <div
              style={{
                aspectRatio: "16/9",
                minHeight: 320,
                background: "#000",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 16,
                overflow: "hidden",
              }}
            >
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 64, marginBottom: 16 }}>
                  {activeLesson?.type === "pdf"
                    ? "📄"
                    : activeLesson?.type === "live_class"
                    ? "📡"
                    : "🎥"}
                </div>
                <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 15 }}>
                  {activeLesson ? activeLesson.title : "Select a lesson to start"}
                </p>
              </div>
            </div>
          )}

          {/* Current lesson info */}
          {activeLesson && (
            <div style={{ marginTop: 20 }}>
              <h1 style={{ fontSize: 22, fontWeight: 800, color: "#1e293b", marginBottom: 8 }}>
                {activeLesson.title}
              </h1>
              <div style={{ display: "flex", gap: 12, fontSize: 13, color: "#64748b" }}>
                <span>
                  {activeLesson.type === "video"
                    ? "🎥 Video"
                    : activeLesson.type === "pdf"
                    ? "📄 PDF"
                    : activeLesson.type === "quiz"
                    ? "📝 Quiz"
                    : "📡 Live Class"}
                </span>
                {activeLesson.duration_seconds && (
                  <span>{Math.floor(activeLesson.duration_seconds / 60)} min</span>
                )}
                {completedLessons.has(activeLesson.id) && (
                  <span style={{ color: "#10b981", fontWeight: 600 }}>✓ Completed</span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right — Lesson list sidebar */}
        <div style={{ position: "sticky", top: 100 }}>
          <div
            style={{
              background: "#fff",
              border: "1px solid #e2e8f0",
              borderRadius: 16,
              overflow: "hidden",
              boxShadow: "0 4px 16px rgba(0,0,0,0.04)",
            }}
          >
            <div style={{ padding: "16px 20px", borderBottom: "1px solid #e2e8f0" }}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: "#1e293b", margin: 0 }}>Course Content</h2>
              <p style={{ fontSize: 13, color: "#94a3b8", marginTop: 4 }}>
                {course.modules?.length || 0} sections ·{" "}
                {course.modules?.reduce((a, m) => a + (m.lessons?.length || 0), 0)} lessons
              </p>
            </div>
            <div style={{ maxHeight: "calc(100vh - 200px)", overflowY: "auto" }}>
              {course.modules?.map((mod) => (
                <div key={mod.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                  <div
                    style={{
                      padding: "12px 20px",
                      background: "#f8fafc",
                      fontWeight: 600,
                      fontSize: 14,
                      color: "#334155",
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <span>📁</span> {mod.title}
                  </div>
                  {mod.lessons?.map((lesson) => (
                    <div
                      key={lesson.id}
                      onClick={() => selectLesson(lesson)}
                      style={{
                        padding: "10px 20px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        cursor: "pointer",
                        background:
                          activeLesson?.id === lesson.id ? "#eef2ff" : "transparent",
                        transition: "background 0.2s",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <span style={{ fontSize: 16 }}>
                          {lesson.type === "video"
                            ? "🎬"
                            : lesson.type === "pdf"
                            ? "📄"
                            : lesson.type === "quiz"
                            ? "📝"
                            : "📡"}
                        </span>
                        <span
                          style={{
                            fontSize: 13,
                            color:
                              activeLesson?.id === lesson.id ? "#6366f1" : "#374151",
                            fontWeight:
                              activeLesson?.id === lesson.id ? 600 : 400,
                          }}
                        >
                          {lesson.title}
                        </span>
                        {completedLessons.has(lesson.id) && (
                          <span style={{ color: "#10b981", fontSize: 12 }}>✓</span>
                        )}
                      </div>
                      <span style={{ fontSize: 11, color: "#94a3b8" }}>
                        {lesson.duration_seconds
                          ? `${Math.floor(lesson.duration_seconds / 60)}m`
                          : ""}
                      </span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Doubt Section */}
      <DoubtSection courseId={courseId} />

      {/* Review Section */}
      <ReviewSection courseId={courseId} />
    </div>
  );
}