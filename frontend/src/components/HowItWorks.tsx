"use client";
import { useState } from "react";

const steps = [
  {
    num: "01", emoji: "🏢",
    title: "Onboard Your Institute",
    sub: "5 minutes to go live",
    grad: "linear-gradient(135deg,#6366f1,#8b5cf6)",
    points: ["Sign up and set your institute name", "Upload logo and set brand colors", "Connect your Razorpay account", "Invite teachers via email"],
    mockup: (
      <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🏢</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0" }}>Institute Setup</div>
            <div style={{ fontSize: 11, color: "rgba(226,232,240,0.4)" }}>Step 1 of 4</div>
          </div>
        </div>
        {[{ label: "Institute Name", val: "Kumar IIT Academy" }, { label: "City", val: "Patna, Bihar" }, { label: "Razorpay Key", val: "rzp_live_••••••••" }].map((f, i) => (
          <div key={i} style={{ background: "rgba(255,255,255,0.05)", borderRadius: 12, padding: "10px 14px", border: "1px solid rgba(255,255,255,0.08)" }}>
            <div style={{ fontSize: 11, color: "rgba(226,232,240,0.4)", marginBottom: 4 }}>{f.label}</div>
            <div style={{ fontSize: 14, color: "#e2e8f0", fontWeight: 500 }}>{f.val}</div>
          </div>
        ))}
        <div style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", borderRadius: 12, padding: "12px 0", textAlign: "center", color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
          Launch My Platform →
        </div>
      </div>
    ),
  },
  {
    num: "02", emoji: "📚",
    title: "Create & Teach",
    sub: "Your content, your way",
    grad: "linear-gradient(135deg,#10b981,#059669)",
    points: ["Upload video lectures in HD", "Schedule live classes with one click", "Build JEE/NEET style test series", "Share PDFs, notes and assignments"],
    mockup: (
      <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: "#e2e8f0" }}>Course Builder</div>
          <div style={{ fontSize: 11, color: "#10b981", background: "rgba(16,185,129,0.15)", border: "1px solid rgba(16,185,129,0.3)", padding: "3px 10px", borderRadius: 999, fontWeight: 600 }}>● Live</div>
        </div>
        {[{ emoji: "🎥", title: "Chapter 1: Mechanics", count: "8 lessons", color: "#818cf8" }, { emoji: "⬆️", title: "Chapter 2: Thermodynamics", count: "6 lessons", color: "#34d399" }, { emoji: "📖", title: "Chapter 3: Test Series", count: "3 lessons", color: "#fbbf24" }].map((c, i) => (
          <div key={i} style={{ background: "rgba(255,255,255,0.04)", borderRadius: 12, padding: "12px 14px", border: "1px solid rgba(255,255,255,0.07)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 16 }}>{c.emoji}</span>
              <span style={{ fontSize: 13, color: "#e2e8f0", fontWeight: 500 }}>{c.title}</span>
            </div>
            <span style={{ fontSize: 12, color: "rgba(226,232,240,0.4)" }}>{c.count}</span>
          </div>
        ))}
        <div style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.25)", borderRadius: 12, padding: "10px 14px", display: "flex", alignItems: "center", gap: 8 }}>
          <span className="pulse" style={{ width: 8, height: 8, borderRadius: "50%", background: "#10b981", display: "inline-block", flexShrink: 0 }} />
          <span style={{ fontSize: 13, color: "#10b981", fontWeight: 500 }}>Live class starting in 5 min</span>
        </div>
      </div>
    ),
  },
  {
    num: "03", emoji: "📈",
    title: "Grow & Earn",
    sub: "Revenue on autopilot",
    grad: "linear-gradient(135deg,#f59e0b,#d97706)",
    points: ["Students enroll and pay via Razorpay", "Payouts hit your account automatically", "Track revenue and analytics daily", "Scale to 10,000+ students seamlessly"],
    mockup: (
      <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: "#e2e8f0", marginBottom: 4 }}>Revenue Dashboard</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {[{ label: "Today", val: "₹84,200", color: "#34d399" }, { label: "This Month", val: "₹12.4L", color: "#818cf8" }, { label: "Students", val: "2,847", color: "#a78bfa" }, { label: "Courses", val: "48", color: "#fbbf24" }].map((s, i) => (
            <div key={i} style={{ background: "rgba(255,255,255,0.04)", borderRadius: 12, padding: "12px 14px", border: "1px solid rgba(255,255,255,0.07)" }}>
              <div style={{ fontSize: 11, color: "rgba(226,232,240,0.4)", marginBottom: 4 }}>{s.label}</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: s.color }}>{s.val}</div>
            </div>
          ))}
        </div>
        <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: 12, padding: "14px", border: "1px solid rgba(255,255,255,0.07)" }}>
          <div style={{ fontSize: 11, color: "rgba(226,232,240,0.4)", marginBottom: 10 }}>Weekly Revenue</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 52 }}>
            {[35, 55, 40, 70, 52, 88, 65].map((h, i) => (
              <div key={i} style={{ flex: 1, borderRadius: "4px 4px 0 0", background: i === 5 ? "linear-gradient(to top,#6366f1,#8b5cf6)" : "rgba(99,102,241,0.25)", height: `${h}%`, transition: "all 0.3s" }} />
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
            {["M","T","W","T","F","S","S"].map((d, i) => (
              <span key={i} style={{ fontSize: 10, color: "rgba(226,232,240,0.25)", flex: 1, textAlign: "center" }}>{d}</span>
            ))}
          </div>
        </div>
      </div>
    ),
  },
];

export default function HowItWorks() {
  const [active, setActive] = useState(0);
  return (
    <section id="how-it-works" style={{ padding: "80px 0 100px" }}>
      <div style={{ maxWidth: 1160, margin: "0 auto", padding: "0 24px" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 60 }}>
          <div style={{ display: "inline-block", padding: "5px 14px", borderRadius: 999, background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.25)", marginBottom: 20 }}>
            <span style={{ fontSize: 12, color: "rgba(52,211,153,0.9)", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" }}>Simple Process</span>
          </div>
          <h2 style={{ fontSize: "clamp(32px,4vw,52px)", fontWeight: 800, color: "#fff", letterSpacing: "-1.5px", marginBottom: 16, lineHeight: 1.1 }}>
            Live in{" "}
            <span style={{ background: "linear-gradient(135deg,#a5b4fc,#818cf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>3 steps</span>
          </h2>
          <p style={{ fontSize: 17, color: "rgba(226,232,240,0.55)", maxWidth: 480, margin: "0 auto" }}>
            No technical knowledge needed. We handle everything.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40, alignItems: "start" }}>

          {/* Left — Steps */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {steps.map((s, i) => (
              <div key={i} onClick={() => setActive(i)}
                style={{ padding: 28, borderRadius: 24, border: `1px solid ${active === i ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.07)"}`, background: active === i ? `linear-gradient(135deg, ${i===0?"rgba(99,102,241,0.08)":i===1?"rgba(16,185,129,0.08)":"rgba(245,158,11,0.08)"}, rgba(255,255,255,0.02))` : "rgba(255,255,255,0.02)", cursor: "pointer", transition: "all 0.3s ease", transform: active === i ? "scale(1.01)" : "scale(1)" }}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 20 }}>
                  <div>
                    <div style={{ width: 52, height: 52, borderRadius: 16, background: s.grad, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, marginBottom: 6, transform: active === i ? "scale(1.1)" : "scale(1)", transition: "transform 0.3s" }}>
                      {s.emoji}
                    </div>
                    <div style={{ fontSize: 11, color: "rgba(226,232,240,0.2)", fontWeight: 700, textAlign: "center" }}>{s.num}</div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, color: "rgba(226,232,240,0.4)", marginBottom: 4 }}>{s.sub}</div>
                    <div style={{ fontSize: 20, fontWeight: 700, color: "#e2e8f0", marginBottom: 16, lineHeight: 1.2 }}>{s.title}</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                      {s.points.map((p, j) => (
                        <div key={j} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={{ color: "#34d399", fontSize: 14, flexShrink: 0 }}>✓</span>
                          <span style={{ fontSize: 13, color: "rgba(226,232,240,0.6)", lineHeight: 1.4 }}>{p}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Right — Mockup */}
          <div style={{ position: "sticky", top: 100 }}>
            <div style={{ borderRadius: 24, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.03)", backdropFilter: "blur(20px)", overflow: "hidden" }}>
              {/* Window chrome */}
              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
                {["#f43f5e","#fbbf24","#10b981"].map((c, i) => <div key={i} style={{ width: 12, height: 12, borderRadius: "50%", background: c, opacity: 0.8 }} />)}
                <div style={{ flex: 1, textAlign: "center", fontSize: 12, color: "rgba(226,232,240,0.3)" }}>app.educore.in</div>
              </div>
              {/* Mockup content */}
              <div style={{ minHeight: 320, transition: "all 0.4s ease" }}>
                {steps[active].mockup}
              </div>
              {/* Step label + dots */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 20px", borderTop: "1px solid rgba(255,255,255,0.07)" }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: "#fff", background: steps[active].grad, padding: "4px 12px", borderRadius: 999 }}>
                  Step {steps[active].num} — {steps[active].title}
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  {steps.map((_, i) => (
                    <div key={i} onClick={() => setActive(i)} style={{ height: 6, borderRadius: 3, background: active===i ? "#6366f1" : "rgba(255,255,255,0.2)", width: active===i ? 28 : 12, transition: "all 0.3s", cursor: "pointer" }} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}