"use client";
import { useEffect, useRef, useState } from "react";

const stats = [
  { value: 500,  suffix: "+",   label: "Institutes Onboarded",   color: "#818cf8" },
  { value: 200,  suffix: "K+",  label: "Students Learning",       color: "#a78bfa" },
  { value: 10,   suffix: "Cr+", label: "Revenue Processed (₹)",  color: "#34d399" },
  { value: 99.9, suffix: "%",   label: "Uptime Guarantee",        color: "#fbbf24" },
];

function Counter({ value, suffix, color }: { value: number; suffix: string; color: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const done = useRef(false);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !done.current) {
        done.current = true;
        const start = Date.now();
        const dur = 2000;
        const tick = () => {
          const p = Math.min((Date.now() - start) / dur, 1);
          const ease = 1 - Math.pow(1 - p, 3);
          setCount(parseFloat((value * ease).toFixed(1)));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    }, { threshold: 0.5 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [value]);

  return (
    <div ref={ref} style={{ fontSize: "clamp(36px,4.5vw,58px)", fontWeight: 800, letterSpacing: "-2px", lineHeight: 1, color }}>
      {count}{suffix}
    </div>
  );
}

export default function Stats() {
  return (
    <section style={{ padding: "0 0 80px" }}>
      <div style={{ maxWidth: 1160, margin: "0 auto", padding: "0 24px" }}>
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 24, padding: "52px 48px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 40, textAlign: "center" }}>
            {stats.map((s, i) => (
              <div key={i}>
                <Counter value={s.value} suffix={s.suffix} color={s.color} />
                <div style={{ fontSize: 14, color: "rgba(226,232,240,0.45)", marginTop: 8, fontWeight: 500 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}