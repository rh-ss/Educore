"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import api from "@/lib/api";
import toast from "react-hot-toast";

interface Question {
  id:             string;
  question_text:  string;
  option_a:       string;
  option_b:       string;
  option_c:       string;
  option_d:       string;
  correct_option: "a" | "b" | "c" | "d";
  marks:          number;
  negative_marks: number;
  explanation?:   string;
}

const emptyQ = {
  id:             "",
  question_text:  "",
  option_a:       "",
  option_b:       "",
  option_c:       "",
  option_d:       "",
  correct_option: "a" as const,
  marks:          4,
  negative_marks: 1,
  explanation:    "",
};

export default function QuestionBankPage() {
  const params   = useParams();
  const testId   = String(params.id);
  const router   = useRouter();

  const [test,      setTest]      = useState<any>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [showForm,  setShowForm]  = useState(false);
  const [saving,    setSaving]    = useState(false);
  const [form,      setForm]      = useState<Question>(emptyQ);
  const [editId,    setEditId]    = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get(`/api/tests/${testId}`),
    ]).then(([t]) => {
      setTest(t.data.test);
      setQuestions(t.data.test.questions || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, [testId]);

  const saveQuestion = async () => {
    if (!form.question_text.trim()) { toast.error("Question text required"); return; }
    if (!form.option_a.trim() || !form.option_b.trim() || !form.option_c.trim() || !form.option_d.trim()) {
      toast.error("All 4 options required"); return;
    }
    setSaving(true);
    try {
      const res = await api.post(`/api/tests/${testId}/questions`, form);
      setQuestions(q => [...q, res.data.question]);
      setForm(emptyQ);
      setShowForm(false);
      toast.success("Question added!");
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to add question");
    } finally { setSaving(false); }
  };

  const publishTest = async () => {
    setPublishing(true);
    try {
      await api.patch(`/api/tests/${testId}`, { is_published: !test?.is_published });
      setTest((t: any) => ({ ...t, is_published: !t.is_published }));
      toast.success(test?.is_published ? "Test unpublished" : "Test published! Students can now take it.");
    } catch { toast.error("Failed to update"); }
    finally { setPublishing(false); }
  };

  const inp: React.CSSProperties = {
    width: "100%", padding: "10px 14px", borderRadius: 10,
    border: "1px solid #e2e8f0", background: "#f8fafc",
    color: "#1e293b", fontSize: 14, outline: "none", fontFamily: "Inter, sans-serif",
  };

  const optionColors: Record<string, { bg: string; border: string; color: string }> = {
    a: { bg: "#eff6ff", border: "#bfdbfe", color: "#1d4ed8" },
    b: { bg: "#f0fdf4", border: "#bbf7d0", color: "#15803d" },
    c: { bg: "#fff7ed", border: "#fed7aa", color: "#c2410c" },
    d: { bg: "#fdf4ff", border: "#e9d5ff", color: "#7e22ce" },
  };

  if (loading) return (
    <div style={{ display: "flex", justifyContent: "center", padding: 80 }}>
      <div style={{ width: 36, height: 36, border: "3px solid #e0e7ff", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{ maxWidth: 860, margin: "0 auto" }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 28, flexWrap: "wrap", gap: 16 }}>
        <div>
          <button onClick={() => router.push("/dashboard/tests")}
            style={{ background: "none", border: "none", color: "#6366f1", fontSize: 14, fontWeight: 600, cursor: "pointer", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
            ← Back to Tests
          </button>
          <h2 style={{ fontSize: 24, fontWeight: 800, color: "#1e293b" }}>{test?.title}</h2>
          <p style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>
            {questions.length} questions · {test?.duration_minutes} min · {test?.total_marks} marks
          </p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={() => { setShowForm(!showForm); setForm(emptyQ); }}
            style={{ padding: "10px 20px", borderRadius: 11, border: "1px solid #c7d2fe", background: "#eef2ff", color: "#6366f1", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
            + Add Question
          </button>
          <button onClick={publishTest} disabled={publishing || questions.length === 0}
            style={{
              padding: "10px 20px",
              borderRadius: 11,
              background: publishing || questions.length === 0
                ? "rgba(99,102,241,0.4)"
                : test?.is_published
                  ? "#fef2f2"
                  : "linear-gradient(135deg,#6366f1,#8b5cf6)",
              color: test?.is_published ? "#ef4444" : "#fff",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              border: test?.is_published ? "1px solid #fecaca" : "none",
            }}>
            {publishing ? "..." : test?.is_published ? "⬇️ Unpublish" : "🚀 Publish Test"}
          </button>
        </div>
      </div>

      {/* Test info banner */}
      <div style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", borderRadius: 16, padding: "16px 24px", marginBottom: 24, display: "flex", gap: 32, flexWrap: "wrap" }}>
        {[
          { label: "Questions",     val: questions.length },
          { label: "Total Marks",   val: test?.total_marks },
          { label: "Passing Marks", val: test?.passing_marks },
          { label: "Duration",      val: `${test?.duration_minutes} min` },
          { label: "Status",        val: test?.is_published ? "🟢 Published" : "🟡 Draft" },
        ].map((s, i) => (
          <div key={i} style={{ textAlign: "center" }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: "#fff" }}>{s.val}</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Warning if no questions */}
      {questions.length === 0 && !showForm && (
        <div style={{ textAlign: "center", padding: "60px 0", background: "#fff", borderRadius: 20, border: "1px solid #e2e8f0", marginBottom: 24 }}>
          <div style={{ fontSize: 52, marginBottom: 14 }}>📝</div>
          <h3 style={{ fontSize: 18, fontWeight: 700, color: "#1e293b", marginBottom: 6 }}>No questions yet</h3>
          <p style={{ fontSize: 14, color: "#94a3b8", marginBottom: 20 }}>Add questions to make this test ready for students</p>
          <button onClick={() => setShowForm(true)}
            style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", color: "#fff", padding: "12px 28px", borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
            + Add First Question
          </button>
        </div>
      )}

      {/* Add Question Form */}
      {showForm && (
        <div style={{ background: "#fff", border: "2px solid #c7d2fe", borderRadius: 20, padding: 28, marginBottom: 24, boxShadow: "0 4px 20px rgba(99,102,241,0.1)" }}>
          <h3 style={{ fontSize: 17, fontWeight: 700, color: "#1e293b", marginBottom: 20 }}>
            {editId ? "Edit Question" : `Add Question ${questions.length + 1}`}
          </h3>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Question text */}
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 7 }}>Question *</label>
              <textarea
                placeholder="Type your question here..."
                value={form.question_text}
                onChange={e => setForm(f => ({ ...f, question_text: e.target.value }))}
                rows={3}
                style={{ ...inp, resize: "vertical" }}
                onFocus={e => (e.currentTarget.style.borderColor = "#6366f1")}
                onBlur={e => (e.currentTarget.style.borderColor = "#e2e8f0")}
              />
            </div>

            {/* Options */}
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 10 }}>
                Options * <span style={{ fontSize: 12, color: "#94a3b8", fontWeight: 400 }}>(select the correct answer)</span>
              </label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {(["a","b","c","d"] as const).map(opt => {
                  const isCorrect = form.correct_option === opt;
                  const c = optionColors[opt];
                  return (
                    <div key={opt}
                      style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 12, border: `2px solid ${isCorrect ? c.border : "#e2e8f0"}`, background: isCorrect ? c.bg : "#f8fafc", transition: "all 0.15s", cursor: "pointer" }}
                      onClick={() => setForm(f => ({ ...f, correct_option: opt }))}
                    >
                      <div style={{ width: 28, height: 28, borderRadius: "50%", background: isCorrect ? c.color : "#e2e8f0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, color: isCorrect ? "#fff" : "#64748b", flexShrink: 0, transition: "all 0.15s" }}>
                        {opt.toUpperCase()}
                      </div>
                      <input
                        placeholder={`Option ${opt.toUpperCase()}`}
                        value={form[`option_${opt}` as keyof Question] as string}
                        onChange={e => setForm(f => ({ ...f, [`option_${opt}`]: e.target.value }))}
                        onClick={e => e.stopPropagation()}
                        style={{ flex: 1, background: "transparent", border: "none", outline: "none", fontSize: 14, color: "#1e293b", fontFamily: "Inter, sans-serif" }}
                      />
                      {isCorrect && <span style={{ fontSize: 16, flexShrink: 0 }}>✅</span>}
                    </div>
                  );
                })}
              </div>
              <p style={{ fontSize: 12, color: "#94a3b8", marginTop: 8 }}>
                💡 Click on an option box to mark it as the correct answer
              </p>
            </div>

            {/* Marks + Negative marks + Explanation */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 2fr", gap: 12 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 7 }}>Marks</label>
                <input type="number" value={form.marks} min={1}
                  onChange={e => setForm(f => ({ ...f, marks: parseInt(e.target.value) || 4 }))}
                  style={inp}
                  onFocus={e => (e.currentTarget.style.borderColor = "#6366f1")}
                  onBlur={e => (e.currentTarget.style.borderColor = "#e2e8f0")}
                />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 7 }}>Negative Marks</label>
                <input type="number" value={form.negative_marks} min={0} step={0.25}
                  onChange={e => setForm(f => ({ ...f, negative_marks: parseFloat(e.target.value) || 0 }))}
                  style={inp}
                  onFocus={e => (e.currentTarget.style.borderColor = "#6366f1")}
                  onBlur={e => (e.currentTarget.style.borderColor = "#e2e8f0")}
                />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 7 }}>Explanation (optional)</label>
                <input placeholder="Why is this the correct answer?"
                  value={form.explanation}
                  onChange={e => setForm(f => ({ ...f, explanation: e.target.value }))}
                  style={inp}
                  onFocus={e => (e.currentTarget.style.borderColor = "#6366f1")}
                  onBlur={e => (e.currentTarget.style.borderColor = "#e2e8f0")}
                />
              </div>
            </div>

            {/* Buttons */}
            <div style={{ display: "flex", gap: 12 }}>
              <button onClick={() => { setShowForm(false); setForm(emptyQ); setEditId(null); }}
                style={{ flex: 1, padding: "12px 0", borderRadius: 11, border: "1px solid #e2e8f0", background: "#f8fafc", color: "#64748b", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
                Cancel
              </button>
              <button onClick={saveQuestion} disabled={saving}
                style={{ flex: 2, padding: "12px 0", borderRadius: 11, border: "none", background: saving ? "rgba(99,102,241,0.5)" : "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", fontSize: 14, fontWeight: 700, cursor: saving ? "not-allowed" : "pointer" }}>
                {saving ? "Saving..." : "✓ Save Question"}
              </button>
              <button onClick={async () => { await saveQuestion(); setShowForm(true); setForm(emptyQ); }}
                disabled={saving}
                style={{ flex: 2, padding: "12px 0", borderRadius: 11, border: "1px solid #c7d2fe", background: "#eef2ff", color: "#6366f1", fontSize: 14, fontWeight: 700, cursor: saving ? "not-allowed" : "pointer" }}>
                Save & Add Another →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Questions list */}
      {questions.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {questions.map((q, i) => {
            const c = optionColors[q.correct_option];
            return (
              <div key={q.id} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 22, boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 14 }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                    <div style={{ width: 32, height: 32, borderRadius: 9, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, color: "#fff", flexShrink: 0 }}>
                      {i + 1}
                    </div>
                    <p style={{ fontSize: 15, fontWeight: 600, color: "#1e293b", lineHeight: 1.5, margin: 0 }}>{q.question_text}</p>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                    <span style={{ fontSize: 12, background: "#ecfdf5", color: "#16a34a", padding: "3px 10px", borderRadius: 999, fontWeight: 700, border: "1px solid #bbf7d0" }}>
                      +{q.marks}
                    </span>
                    {Number(q.negative_marks) > 0 && (
                      <span style={{ fontSize: 12, background: "#fef2f2", color: "#ef4444", padding: "3px 10px", borderRadius: 999, fontWeight: 700, border: "1px solid #fecaca" }}>
                        -{q.negative_marks}
                      </span>
                    )}
                  </div>
                </div>

                {/* Options */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginLeft: 44 }}>
                  {(["a","b","c","d"] as const).map(opt => {
                    const isCorrect = opt === q.correct_option;
                    const oc = optionColors[opt];
                    return (
                      <div key={opt} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", borderRadius: 10, background: isCorrect ? oc.bg : "#f8fafc", border: `1px solid ${isCorrect ? oc.border : "#f1f5f9"}` }}>
                        <span style={{ width: 22, height: 22, borderRadius: "50%", background: isCorrect ? oc.color : "#e2e8f0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, color: isCorrect ? "#fff" : "#64748b", flexShrink: 0 }}>
                          {opt.toUpperCase()}
                        </span>
                        <span style={{ fontSize: 13, color: isCorrect ? oc.color : "#374151", fontWeight: isCorrect ? 700 : 400 }}>
                          {q[`option_${opt}` as keyof Question] as string}
                        </span>
                        {isCorrect && <span style={{ marginLeft: "auto", fontSize: 14 }}>✅</span>}
                      </div>
                    );
                  })}
                </div>

                {q.explanation && (
                  <div style={{ marginTop: 12, marginLeft: 44, padding: "10px 14px", background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 10 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: "#ca8a04" }}>💡 Explanation: </span>
                    <span style={{ fontSize: 12, color: "#92400e" }}>{q.explanation}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}