"use client";
import { useEffect, useRef } from "react";

const features = [
  { emoji: "🎥", title: "Video Courses",        desc: "Upload unlimited HD videos. Adaptive streaming, DRM protection & offline sync built in.",              grad: "linear-gradient(135deg,#6366f1,#8b5cf6)", size: "large"  },
  { emoji: "📡", title: "Live Classes",          desc: "HD live sessions with recording, chat & attendance. Auto-saves replay for students.",                  grad: "linear-gradient(135deg,#f43f5e,#e11d48)", size: "medium" },
  { emoji: "📝", title: "JEE/NEET Test Engine",  desc: "Full-screen timed tests, negative marking, question palette & instant results.",                      grad: "linear-gradient(135deg,#f59e0b,#d97706)", size: "small"  },
  { emoji: "₹",  title: "Razorpay Payments",     desc: "Collect fees, auto-split payouts, subscriptions & refunds. Recover cost with just 2 enrollments.",    grad: "linear-gradient(135deg,#10b981,#059669)", size: "small"  },
  { emoji: "📊", title: "Deep Analytics",        desc: "Track progress, revenue, dropout rates & engagement in real time.",                                   grad: "linear-gradient(135deg,#3b82f6,#2563eb)", size: "small"  },
  { emoji: "📱", title: "Flutter Mobile App",    desc: "Branded iOS & Android app for students with offline video & push notifications.",                     grad: "linear-gradient(135deg,#8b5cf6,#7c3aed)", size: "small"  },
  { emoji: "🌐", title: "Custom Domain",         desc: "learn.yourinstitute.com — fully white-labeled, looks 100% yours.",                                   grad: "linear-gradient(135deg,#ec4899,#db2777)", size: "medium" },
  { emoji: "🔒", title: "Multi-Tenant Security", desc: "Every institute gets isolated data. Zero leakage guaranteed.",                                        grad: "linear-gradient(135deg,#64748b,#475569)", size: "small"  },
  { emoji: "⚡", title: "99.9% Uptime SLA",      desc: "Enterprise infrastructure. Your students never face downtime.",                                       grad: "linear-gradient(135deg,#fbbf24,#f59e0b)", size: "small"  },
];

export default function Features() {
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          (e.target as HTMLElement).style.opacity = "1";
          (e.target as HTMLElement).style.transform = "translateY(0)";
        }
      });
    }, { threshold: 0.1 });
    refs.current.forEach(r => r && obs.observe(r));
    return () => obs.disconnect();
  }, []);

  // Build grid layout: row1 = large(5) + medium(4) + small(3), row2 = small×3, row3 = medium(5)+small(4)+small(3)
  const colMap = { large: "span 5", medium: "span 4", small: "span 3" };

  return (
    <section id="features" style={{ padding: "80px 0 100px" }}>
      <div style={{ maxWidth: 1160, margin: "0 auto", padding: "0 24px" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 60 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "5px 14px", borderRadius: 999, background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.25)", marginBottom: 20 }}>
            <span style={{ fontSize: 12, color: "rgba(165,180,252,0.8)", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" }}>⚡ Everything You Need</span>
          </div>
          <h2 style={{ fontSize: "clamp(32px,4vw,52px)", fontWeight: 800, color: "#fff", letterSpacing: "-1.5px", marginBottom: 16, lineHeight: 1.1 }}>
            One platform.{" "}
            <span style={{ background: "linear-gradient(135deg,#a5b4fc,#818cf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Infinite possibilities.
            </span>
          </h2>
          <p style={{ fontSize: 17, color: "rgba(226,232,240,0.55)", maxWidth: 520, margin: "0 auto", lineHeight: 1.6 }}>
            Every tool a coaching institute needs — built, integrated, and ready to deploy.
          </p>
        </div>

        {/* Responsive grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(12, 1fr)", gap: 16, gridAutoRows: "minmax(180px, auto)" }}>
          {features.map((f, i) => (
            <div key={i}
              ref={el => { refs.current[i] = el; }}
              style={{
                gridColumn: `span ${f.size === "large" ? 5 : f.size === "medium" ? 4 : 4}`,
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 20,
                padding: 28,
                display: "flex",
                flexDirection: "column",
                gap: 16,
                opacity: 0,
                transform: "translateY(30px)",
                transition: `opacity 0.6s ease ${i * 0.07}s, transform 0.6s ease ${i * 0.07}s`,
                cursor: "default",
                position: "relative",
                overflow: "hidden",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = "rgba(99,102,241,0.35)";
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.boxShadow = "0 20px 50px rgba(0,0,0,0.35)";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <div style={{ width: 48, height: 48, borderRadius: 14, background: f.grad, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>
                {f.emoji}
              </div>
              <div>
                <div style={{ fontSize: 17, fontWeight: 700, color: "#e2e8f0", marginBottom: 8, lineHeight: 1.3 }}>{f.title}</div>
                <div style={{ fontSize: 14, color: "rgba(226,232,240,0.5)", lineHeight: 1.6 }}>{f.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}