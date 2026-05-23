"use client";
import { useEffect, useState, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import api from "@/lib/api";
import { getUser } from "@/lib/auth";

export default function TestAttemptPage() {
  const params  = useParams();
  const testId  = String(params.id);
  const router = useRouter();
  const [test, setTest] = useState<any>(null);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentQ, setCurrentQ] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showPalette, setShowPalette] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const init = async () => {
      try {
        const [testRes, attemptRes] = await Promise.all([
          api.get(`/api/tests/${testId}`),
          api.post(`/api/tests/${testId}/attempt/start`),
        ]);
        setTest(testRes.data.test);
        setAttemptId(attemptRes.data.attempt.id);
        setTimeLeft(testRes.data.test.duration_minutes * 60);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [testId]);

  // Timer
  useEffect(() => {
    if (!test || submitted) return;
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { handleSubmit(); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [test, submitted]);

  const handleSubmit = async () => {
    if (!attemptId || submitting) return;
    if (timerRef.current) clearInterval(timerRef.current);
    setSubmitting(true);
    try {
      const res = await api.post(`/api/tests/attempt/${attemptId}/submit`, { answers });
      setResult(res.data);
      setSubmitted(true);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const getQStatus = (idx: number) => {
    const q = test?.questions?.[idx];
    if (!q) return "gray";
    if (answers[q.id]) return "green";
    if (idx === currentQ) return "orange";
    return "gray";
  };

  if (loading) return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 40, height: 40, border: "3px solid #e0e7ff", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  // Results screen
  if (submitted && result) {
    const total   = test.questions.length;
    const correct = test.questions.filter((q: any) => answers[q.id] === q.correct_option).length;
    const wrong   = Object.keys(answers).length - correct;
    const skipped = total - Object.keys(answers).length;
    const score   = result.score || 0;
    const pct     = Math.max(0, Math.round((score / test.total_marks) * 100));
    const passed  = score >= test.passing_marks;

    return (
      <div style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "Inter, sans-serif" }}>
        <div style={{ maxWidth: 700, margin: "0 auto", padding: "48px 24px" }}>

          {/* Result card */}
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 28, padding: 48, textAlign: "center", boxShadow: "0 8px 32px rgba(0,0,0,0.08)", marginBottom: 28 }}>
            <div style={{ fontSize: 72, marginBottom: 20 }}>{passed ? "🏆" : "📝"}</div>
            <h1 style={{ fontSize: 32, fontWeight: 800, color: "#1e293b", marginBottom: 8 }}>
              {passed ? "Congratulations!" : "Keep Practicing!"}
            </h1>
            <p style={{ fontSize: 16, color: "#64748b", marginBottom: 32 }}>
              {passed ? "You passed the test!" : `You need ${test.passing_marks} marks to pass.`}
            </p>

            {/* Score circle */}
            <div style={{ width: 140, height: 140, borderRadius: "50%", background: passed ? "linear-gradient(135deg,#10b981,#059669)" : "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", margin: "0 auto 36px", boxShadow: `0 8px 32px ${passed ? "rgba(16,185,129,0.3)" : "rgba(99,102,241,0.3)"}` }}>
              <div style={{ fontSize: 36, fontWeight: 800, color: "#fff", lineHeight: 1 }}>{score}</div>
              <div style={{ fontSize: 13, color: "rgba(255,255,255,0.8)", marginTop: 4 }}>/ {test.total_marks}</div>
            </div>

            {/* Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 32 }}>
              {[
                { label: "Correct",  value: correct, color: "#10b981", bg: "#ecfdf5" },
                { label: "Wrong",    value: wrong,   color: "#ef4444", bg: "#fef2f2" },
                { label: "Skipped",  value: skipped, color: "#f59e0b", bg: "#fffbeb" },
                { label: "Accuracy", value: `${pct}%`, color: "#6366f1", bg: "#eef2ff" },
              ].map((s, i) => (
                <div key={i} style={{ background: s.bg, borderRadius: 14, padding: "16px 8px", textAlign: "center" }}>
                  <div style={{ fontSize: 24, fontWeight: 800, color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: 12, color: "#64748b", marginTop: 4, fontWeight: 600 }}>{s.label}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button onClick={() => router.push("/learn/tests")}
                style={{ padding: "13px 32px", borderRadius: 12, border: "1px solid #e2e8f0", background: "#f8fafc", color: "#64748b", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
                ← Back to Tests
              </button>
              <button onClick={() => router.push("/learn")}
                style={{ padding: "13px 32px", borderRadius: 12, border: "none", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
                Go to Dashboard →
              </button>
            </div>
          </div>

          {/* Solution review */}
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 24, padding: 28, boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: "#1e293b", marginBottom: 24 }}>Solution Review</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {test.questions.map((q: any, i: number) => {
                const userAns    = answers[q.id];
                const isCorrect  = userAns === q.correct_option;
                const isWrong    = userAns && !isCorrect;
                return (
                  <div key={q.id} style={{ padding: 20, borderRadius: 16, background: isCorrect ? "#f0fdf4" : isWrong ? "#fef2f2" : "#f8fafc", border: `1px solid ${isCorrect ? "#bbf7d0" : isWrong ? "#fecaca" : "#e2e8f0"}` }}>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 12 }}>
                      <div style={{ width: 28, height: 28, borderRadius: 8, background: isCorrect ? "#10b981" : isWrong ? "#ef4444" : "#94a3b8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, color: "#fff", flexShrink: 0 }}>
                        {isCorrect ? "✓" : isWrong ? "✗" : "—"}
                      </div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: "#1e293b", lineHeight: 1.5 }}>
                        Q{i + 1}. {q.question_text}
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginLeft: 40 }}>
                      {["a", "b", "c", "d"].map(opt => {
                        const optText = q[`option_${opt}`];
                        const isCorrectOpt = opt === q.correct_option;
                        const isUserOpt    = opt === userAns;
                        return (
                          <div key={opt} style={{ padding: "8px 12px", borderRadius: 10, fontSize: 13, background: isCorrectOpt ? "#dcfce7" : isUserOpt && !isCorrectOpt ? "#fee2e2" : "#f1f5f9", color: isCorrectOpt ? "#16a34a" : isUserOpt && !isCorrectOpt ? "#dc2626" : "#374151", fontWeight: isCorrectOpt || isUserOpt ? 700 : 400, border: `1px solid ${isCorrectOpt ? "#bbf7d0" : isUserOpt && !isCorrectOpt ? "#fecaca" : "transparent"}` }}>
                            {opt.toUpperCase()}. {optText}
                          </div>
                        );
                      })}
                    </div>
                    {q.explanation && (
                      <div style={{ marginTop: 12, marginLeft: 40, padding: "10px 14px", background: "#fffbeb", borderRadius: 10, border: "1px solid #fde68a" }}>
                        <span style={{ fontSize: 12, fontWeight: 700, color: "#ca8a04" }}>💡 Explanation: </span>
                        <span style={{ fontSize: 12, color: "#92400e" }}>{q.explanation}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const question = test?.questions?.[currentQ];

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "Inter, sans-serif" }}>

      {/* Header */}
      <div style={{ background: "#fff", borderBottom: "1px solid #e2e8f0", padding: "0 32px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 50, boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
        <div style={{ fontSize: 16, fontWeight: 800, color: "#1e293b" }}>{test?.title}</div>

        {/* Timer */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 20px", borderRadius: 12, background: timeLeft < 300 ? "#fef2f2" : "#f0fdf4", border: `1px solid ${timeLeft < 300 ? "#fecaca" : "#bbf7d0"}` }}>
          <span style={{ fontSize: 16 }}>⏱</span>
          <span style={{ fontSize: 18, fontWeight: 800, color: timeLeft < 300 ? "#ef4444" : "#16a34a", fontFamily: "monospace" }}>
            {formatTime(timeLeft)}
          </span>
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          <button onClick={() => setShowPalette(!showPalette)}
            style={{ padding: "8px 16px", borderRadius: 10, border: "1px solid #e2e8f0", background: "#f8fafc", color: "#64748b", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
            📊 Palette
          </button>
          <button onClick={() => { if (confirm("Submit the test?")) handleSubmit(); }}
            style={{ padding: "8px 20px", borderRadius: 10, border: "none", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
            Submit Test
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 24px", display: "grid", gridTemplateColumns: "1fr 240px", gap: 24, alignItems: "start" }}>

        {/* Question */}
        <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 24, padding: 36, boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
          {/* Progress */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
            <span style={{ fontSize: 13, color: "#94a3b8", fontWeight: 600 }}>
              Question {currentQ + 1} of {test?.questions?.length}
            </span>
            <div style={{ display: "flex", gap: 8 }}>
              <span style={{ fontSize: 12, background: "#dcfce7", color: "#16a34a", padding: "3px 10px", borderRadius: 999, fontWeight: 700 }}>+{question?.marks || 4} marks</span>
              <span style={{ fontSize: 12, background: "#fef2f2", color: "#ef4444", padding: "3px 10px", borderRadius: 999, fontWeight: 700 }}>-{question?.negative_marks || 1} wrong</span>
            </div>
          </div>

          {/* Progress bar */}
          <div style={{ height: 4, background: "#f1f5f9", borderRadius: 2, marginBottom: 28, overflow: "hidden" }}>
            <div style={{ height: "100%", background: "linear-gradient(90deg,#6366f1,#8b5cf6)", borderRadius: 2, width: `${((currentQ + 1) / (test?.questions?.length || 1)) * 100}%`, transition: "width 0.3s" }} />
          </div>

          {/* Question text */}
          <div style={{ fontSize: 18, fontWeight: 700, color: "#1e293b", lineHeight: 1.6, marginBottom: 28 }}>
            {question?.question_text}
          </div>

          {/* Options */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {["a", "b", "c", "d"].map(opt => {
              const isSelected = answers[question?.id] === opt;
              return (
                <button key={opt}
                  onClick={() => setAnswers(prev => ({ ...prev, [question.id]: opt }))}
                  style={{ padding: "16px 20px", borderRadius: 14, border: `2px solid ${isSelected ? "#6366f1" : "#e2e8f0"}`, background: isSelected ? "#eef2ff" : "#fff", color: isSelected ? "#3730a3" : "#374151", fontSize: 15, fontWeight: isSelected ? 700 : 500, cursor: "pointer", textAlign: "left", transition: "all 0.15s", display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 10, border: `2px solid ${isSelected ? "#6366f1" : "#d1d5db"}`, background: isSelected ? "#6366f1" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, color: isSelected ? "#fff" : "#6b7280", flexShrink: 0, transition: "all 0.15s" }}>
                    {opt.toUpperCase()}
                  </div>
                  {question?.[`option_${opt}`]}
                </button>
              );
            })}
          </div>

          {/* Navigation */}
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 28 }}>
            <button
              onClick={() => setCurrentQ(q => Math.max(0, q - 1))}
              disabled={currentQ === 0}
              style={{ padding: "12px 24px", borderRadius: 12, border: "1px solid #e2e8f0", background: currentQ === 0 ? "#f8fafc" : "#fff", color: currentQ === 0 ? "#cbd5e1" : "#374151", fontSize: 14, fontWeight: 600, cursor: currentQ === 0 ? "not-allowed" : "pointer" }}>
              ← Previous
            </button>
            <button
              onClick={() => setCurrentQ(q => Math.min((test?.questions?.length || 1) - 1, q + 1))}
              disabled={currentQ === (test?.questions?.length || 1) - 1}
              style={{ padding: "12px 24px", borderRadius: 12, border: "none", background: currentQ === (test?.questions?.length || 1) - 1 ? "rgba(99,102,241,0.4)" : "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", fontSize: 14, fontWeight: 700, cursor: currentQ === (test?.questions?.length || 1) - 1 ? "not-allowed" : "pointer" }}>
              Next →
            </button>
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* Progress summary */}
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, padding: 20, boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
            <h4 style={{ fontSize: 14, fontWeight: 700, color: "#1e293b", marginBottom: 16 }}>Progress</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { label: "Answered",   value: Object.keys(answers).length, color: "#10b981", bg: "#ecfdf5" },
                { label: "Remaining",  value: (test?.questions?.length || 0) - Object.keys(answers).length, color: "#f59e0b", bg: "#fffbeb" },
                { label: "Total",      value: test?.questions?.length || 0, color: "#6366f1", bg: "#eef2ff" },
              ].map((s, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", background: s.bg, borderRadius: 10 }}>
                  <span style={{ fontSize: 13, color: "#374151", fontWeight: 600 }}>{s.label}</span>
                  <span style={{ fontSize: 16, fontWeight: 800, color: s.color }}>{s.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Question palette */}
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, padding: 20, boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
            <h4 style={{ fontSize: 14, fontWeight: 700, color: "#1e293b", marginBottom: 16 }}>Question Palette</h4>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 6 }}>
              {test?.questions?.map((_: any, i: number) => {
                const status = getQStatus(i);
                const colors: Record<string, { bg: string; color: string; border: string }> = {
                  green:  { bg: "#dcfce7", color: "#16a34a", border: "#bbf7d0" },
                  orange: { bg: "#fff7ed", color: "#ea580c", border: "#fed7aa" },
                  gray:   { bg: "#f1f5f9", color: "#64748b", border: "#e2e8f0" },
                };
                const c = colors[status];
                return (
                  <button key={i}
                    onClick={() => setCurrentQ(i)}
                    style={{ width: "100%", aspectRatio: "1", borderRadius: 8, border: `1px solid ${c.border}`, background: i === currentQ ? "#eef2ff" : c.bg, color: i === currentQ ? "#6366f1" : c.color, fontSize: 12, fontWeight: 700, cursor: "pointer", transition: "all 0.15s", outline: i === currentQ ? "2px solid #6366f1" : "none" }}>
                    {i + 1}
                  </button>
                );
              })}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 16 }}>
              {[
                { color: "#dcfce7", border: "#bbf7d0", text: "#16a34a", label: "Answered" },
                { color: "#fff7ed", border: "#fed7aa", text: "#ea580c", label: "Current" },
                { color: "#f1f5f9", border: "#e2e8f0", text: "#64748b", label: "Not visited" },
              ].map((l, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 14, height: 14, borderRadius: 4, background: l.color, border: `1px solid ${l.border}` }} />
                  <span style={{ fontSize: 12, color: "#64748b" }}>{l.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
