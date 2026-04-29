"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

const steps = ["Basic Info", "Curriculum", "Pricing", "Publish"];

export default function NewCoursePage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [courseId, setCourseId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "", description: "", category: "", language: "Hindi",
    price: "0", is_free: false, thumbnail_url: "",
  });

  const inp = (field: string) => ({
    value: form[field as keyof typeof form] as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm(f => ({ ...f, [field]: e.target.value })),
  });

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "12px 16px", borderRadius: 12,
    border: "1px solid #e2e8f0", background: "#fff", color: "#1e293b",
    fontSize: 14, outline: "none", transition: "border-color 0.2s",
    fontFamily: "Inter, sans-serif",
  };

  const handleNext = async () => {
    if (step === 0) {
      if (!form.title || !form.description || !form.category) {
        alert("Please fill all required fields");
        return;
      }
      if (!courseId) {
        setSaving(true);
        try {
          const res = await api.post("/api/courses", form);
          setCourseId(res.data.course.id);
          setStep(1);
        } catch (err: any) {
          alert(err.response?.data?.error || "Failed to create course");
        } finally { setSaving(false); }
      } else setStep(1);
    } else if (step < 3) {
      setStep(s => s + 1);
    } else {
      if (courseId) {
        setSaving(true);
        try {
          await api.patch(`/api/courses/${courseId}`, { is_published: true });
          router.push("/dashboard/courses");
        } catch (err: any) {
          alert("Failed to publish");
        } finally { setSaving(false); }
      }
    }
  };

  return (
    <div style={{ maxWidth: 720, margin: "0 auto" }}>
      {/* Header */}
      <div style={{ marginBottom: 36 }}>
        <button onClick={() => router.back()} style={{ background: "none", border: "none", color: "#6366f1", fontSize: 14, fontWeight: 600, cursor: "pointer", marginBottom: 16, display: "flex", alignItems: "center", gap: 6 }}>
          ← Back to Courses
        </button>
        <h2 style={{ fontSize: 28, fontWeight: 800, color: "#1e293b", letterSpacing: "-0.5px" }}>Create New Course</h2>
      </div>

      {/* Stepper */}
      <div style={{ display: "flex", alignItems: "center", marginBottom: 40, gap: 0 }}>
        {steps.map((s, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: i <= step ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : "#f1f5f9", border: `2px solid ${i <= step ? "#6366f1" : "#e2e8f0"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, color: i <= step ? "#fff" : "#94a3b8", flexShrink: 0, transition: "all 0.3s" }}>
                {i < step ? "✓" : i + 1}
              </div>
              <span style={{ fontSize: 13, fontWeight: i === step ? 700 : 500, color: i === step ? "#6366f1" : i < step ? "#1e293b" : "#94a3b8", whiteSpace: "nowrap" }}>{s}</span>
            </div>
            {i < steps.length - 1 && (
              <div style={{ flex: 1, height: 2, background: i < step ? "#6366f1" : "#e2e8f0", margin: "0 12px", transition: "background 0.3s" }} />
            )}
          </div>
        ))}
      </div>

      {/* Step content */}
      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 24, padding: 36, boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
        {step === 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <h3 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", marginBottom: 4 }}>Basic Information</h3>
            {[
              { label: "Course Title *", field: "title", placeholder: "e.g. JEE Physics Complete Course", type: "input" },
              { label: "Description *", field: "description", placeholder: "What will students learn?", type: "textarea" },
            ].map(f => (
              <div key={f.field}>
                <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 8 }}>{f.label}</label>
                {f.type === "textarea" ? (
                  <textarea {...inp(f.field)} placeholder={f.placeholder} rows={4}
                    style={{ ...inputStyle, resize: "vertical" }}
                    onFocus={e => (e.currentTarget.style.borderColor = "#6366f1")}
                    onBlur={e => (e.currentTarget.style.borderColor = "#e2e8f0")}
                  />
                ) : (
                  <input {...inp(f.field)} placeholder={f.placeholder}
                    style={inputStyle}
                    onFocus={e => (e.currentTarget.style.borderColor = "#6366f1")}
                    onBlur={e => (e.currentTarget.style.borderColor = "#e2e8f0")}
                  />
                )}
              </div>
            ))}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 8 }}>Category *</label>
                <select {...inp("category")} style={{ ...inputStyle, background: "#fff" }}
                  onFocus={e => (e.currentTarget.style.borderColor = "#6366f1")}
                  onBlur={e => (e.currentTarget.style.borderColor = "#e2e8f0")}
                >
                  <option value="">Select category</option>
                  {["JEE/NEET", "Class 10", "Class 12", "Banking", "SSC", "UPSC", "Programming", "Other"].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 8 }}>Language</label>
                <select {...inp("language")} style={{ ...inputStyle, background: "#fff" }}>
                  {["Hindi", "English", "Hinglish"].map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div>
            <h3 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", marginBottom: 4 }}>Curriculum</h3>
            <p style={{ fontSize: 14, color: "#64748b", marginBottom: 28, lineHeight: 1.6 }}>
              Your course has been saved! You can add modules and lessons from the course edit page after creation.
            </p>
            <div style={{ background: "#eef2ff", border: "1px solid #c7d2fe", borderRadius: 16, padding: 24, display: "flex", alignItems: "flex-start", gap: 14 }}>
              <span style={{ fontSize: 24, flexShrink: 0 }}>💡</span>
              <div>
                <h4 style={{ fontSize: 15, fontWeight: 700, color: "#3730a3", marginBottom: 6 }}>Course ID: {courseId}</h4>
                <p style={{ fontSize: 13, color: "#4338ca", lineHeight: 1.6 }}>
                  After publishing, go to course settings to add video modules, PDF lessons, and live class links.
                </p>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <h3 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b" }}>Pricing</h3>
            <div style={{ display: "flex", gap: 16 }}>
              {[
                { label: "Free Course", val: true,  desc: "Students can enroll for free", icon: "🎁" },
                { label: "Paid Course", val: false, desc: "Set a price for enrollment",   icon: "₹"  },
              ].map(opt => (
                <div key={String(opt.val)}
                  onClick={() => setForm(f => ({ ...f, is_free: opt.val }))}
                  style={{ flex: 1, padding: 20, borderRadius: 16, border: `2px solid ${form.is_free === opt.val ? "#6366f1" : "#e2e8f0"}`, background: form.is_free === opt.val ? "#eef2ff" : "#f8fafc", cursor: "pointer", transition: "all 0.2s", textAlign: "center" }}
                >
                  <div style={{ fontSize: 32, marginBottom: 10 }}>{opt.icon}</div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: form.is_free === opt.val ? "#6366f1" : "#1e293b", marginBottom: 4 }}>{opt.label}</div>
                  <div style={{ fontSize: 13, color: "#64748b" }}>{opt.desc}</div>
                </div>
              ))}
            </div>
            {!form.is_free && (
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 8 }}>Course Price (₹)</label>
                <input type="number" {...inp("price")} placeholder="999"
                  style={inputStyle}
                  onFocus={e => (e.currentTarget.style.borderColor = "#6366f1")}
                  onBlur={e => (e.currentTarget.style.borderColor = "#e2e8f0")}
                />
                <p style={{ fontSize: 12, color: "#94a3b8", marginTop: 6 }}>Students pay ₹{form.price} to enroll. You receive 95% after platform fee.</p>
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div style={{ textAlign: "center", padding: "20px 0" }}>
            <div style={{ width: 80, height: 80, borderRadius: "50%", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, margin: "0 auto 24px" }}>🚀</div>
            <h3 style={{ fontSize: 24, fontWeight: 800, color: "#1e293b", marginBottom: 10 }}>Ready to Publish!</h3>
            <p style={{ fontSize: 15, color: "#64748b", maxWidth: 400, margin: "0 auto 28px", lineHeight: 1.6 }}>
              Your course <strong>"{form.title}"</strong> is ready to go live. Students will be able to find and enroll immediately.
            </p>
            <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 16, padding: 20, display: "inline-flex", gap: 32, marginBottom: 8 }}>
              {[
                { label: "Price", val: form.is_free ? "Free" : `₹${form.price}` },
                { label: "Language", val: form.language },
                { label: "Category", val: form.category },
              ].map((d, i) => (
                <div key={i} style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#1e293b" }}>{d.val}</div>
                  <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>{d.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 28 }}>
        <button onClick={() => step > 0 ? setStep(s => s - 1) : router.back()}
          style={{ padding: "12px 28px", borderRadius: 12, border: "1px solid #e2e8f0", background: "#fff", color: "#64748b", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
          {step === 0 ? "Cancel" : "← Back"}
        </button>
        <button onClick={handleNext} disabled={saving}
          style={{ padding: "12px 32px", borderRadius: 12, border: "none", background: saving ? "rgba(99,102,241,0.5)" : "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", fontSize: 14, fontWeight: 700, cursor: saving ? "not-allowed" : "pointer", display: "flex", alignItems: "center", gap: 8 }}>
          {saving ? (
            <span style={{ width: 18, height: 18, border: "2px solid rgba(255,255,255,0.3)", borderTop: "2px solid #fff", borderRadius: "50%", display: "inline-block", animation: "spin 0.8s linear infinite" }} />
          ) : step === 3 ? "🚀 Publish Course" : "Next →"}
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </button>
      </div>
    </div>
  );
}