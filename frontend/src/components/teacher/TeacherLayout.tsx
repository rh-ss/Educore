"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { getUser, clearAuth } from "@/lib/auth";

const navItems = [
  { label: "Dashboard", href: "/teacher",          icon: "📊" },
  { label: "My Courses", href: "/teacher/courses",  icon: "📚" },
  { label: "Doubts",     href: "/teacher/doubts",   icon: "💬" },
  { label: "Tests",      href: "/teacher/tests",    icon: "📝" },
  { label: "Students",   href: "/teacher/students", icon: "👥" },
];

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  const router   = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const u = getUser();
    if (!u || u.role !== "teacher") { router.push("/login"); return; }
    setUser(u);
  }, []);

  if (!user) return (
    <div style={{ minHeight: "100vh", background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 36, height: 36, border: "3px solid #bfdbfe", borderTop: "3px solid #3b82f6", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f0f9ff", fontFamily: "Inter, sans-serif" }}>

      {/* Sidebar — Blue theme for teacher */}
      <aside style={{ width: 220, background: "linear-gradient(180deg, #1d4ed8 0%, #1e40af 100%)", display: "flex", flexDirection: "column", flexShrink: 0, position: "sticky", top: 0, height: "100vh" }}>

        {/* Logo */}
        <div style={{ padding: "24px 20px", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 800, color: "#fff" }}>EduCore</div>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.6)", fontWeight: 600, letterSpacing: "0.05em" }}>TEACHER PORTAL</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "16px 12px", display: "flex", flexDirection: "column", gap: 4 }}>
          {navItems.map(item => {
            const active = pathname === item.href || (item.href !== "/teacher" && pathname.startsWith(item.href));
            return (
              <button key={item.href} onClick={() => router.push(item.href)}
                style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", borderRadius: 12, border: "none", background: active ? "rgba(255,255,255,0.2)" : "transparent", color: active ? "#fff" : "rgba(255,255,255,0.65)", cursor: "pointer", transition: "all 0.2s", textAlign: "left", width: "100%", fontWeight: active ? 700 : 500, fontSize: 14 }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.background = "rgba(255,255,255,0.1)"; }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.background = "transparent"; }}
              >
                <span style={{ fontSize: 18 }}>{item.icon}</span>
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* User */}
        <div style={{ padding: "16px 12px", borderTop: "1px solid rgba(255,255,255,0.1)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", marginBottom: 8 }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, color: "#fff", flexShrink: 0 }}>
              {user.name?.[0]?.toUpperCase()}
            </div>
            <div style={{ overflow: "hidden" }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.name}</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)" }}>Teacher</div>
            </div>
          </div>
          <button onClick={() => { clearAuth(); router.push("/login"); }}
            style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 14px", borderRadius: 10, border: "none", background: "transparent", color: "rgba(255,255,255,0.5)", cursor: "pointer", width: "100%", fontSize: 13, transition: "all 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,0,0,0.2)"; e.currentTarget.style.color = "#fca5a5"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(255,255,255,0.5)"; }}
          >
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, overflow: "auto", minWidth: 0 }}>
        <div style={{ padding: "20px 32px", borderBottom: "1px solid #bae6fd", background: "#fff", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 10, boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: "#1e3a5f" }}>
              {navItems.find(n => pathname === n.href || (n.href !== "/teacher" && pathname.startsWith(n.href)))?.label || "Dashboard"}
            </div>
            <div style={{ fontSize: 12, color: "#64748b" }}>Teacher Portal</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#3b82f6", background: "#eff6ff", border: "1px solid #bfdbfe", padding: "6px 14px", borderRadius: 999, fontWeight: 600 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#3b82f6", display: "inline-block" }} />
            Teacher Mode
          </div>
        </div>
        <div style={{ padding: 32 }}>{children}</div>
      </main>
    </div>
  );
}