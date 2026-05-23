"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { getUser, clearAuth } from "@/lib/auth";
import NotificationBell from "@/components/NotificationBell";

const navItems = [
  { label: "Home",     href: "/learn",          icon: "🏠" },
  { label: "Courses",  href: "/learn/courses",   icon: "📚" },
  { label: "My Tests", href: "/learn/tests",     icon: "📝" },
  { label: "Profile",  href: "/learn/profile",   icon: "👤" },
];

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const router   = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const u = getUser();
    if (!u || u.role !== "student") { router.push("/login"); return; }
    setUser(u);
  }, []);

  if (!user) return (
    <div style={{ minHeight: "100vh", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 36, height: 36, border: "3px solid #e0e7ff", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "Inter, sans-serif" }}>

      {/* Top Navbar */}
      <nav style={{ background: "#fff", borderBottom: "1px solid #e2e8f0", padding: "0 32px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64, position: "sticky", top: 0, zIndex: 50, boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>

        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => router.push("/learn")}>
          <div style={{ width: 32, height: 32, borderRadius: 9, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
          </div>
          <span style={{ fontWeight: 800, fontSize: 17, color: "#1e293b" }}>
            Edu<span style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Core</span>
          </span>
        </div>

        {/* Nav links */}
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          {navItems.map(item => {
            const active = pathname === item.href || (item.href !== "/learn" && pathname.startsWith(item.href));
            return (
              <button key={item.href} onClick={() => router.push(item.href)}
                style={{ display: "flex", alignItems: "center", gap: 7, padding: "8px 16px", borderRadius: 10, border: "none", background: active ? "#eef2ff" : "transparent", color: active ? "#6366f1" : "#64748b", cursor: "pointer", fontSize: 14, fontWeight: active ? 700 : 500, transition: "all 0.2s" }}
                onMouseEnter={e => { if (!active) { e.currentTarget.style.background = "#f8fafc"; e.currentTarget.style.color = "#1e293b"; } }}
                onMouseLeave={e => { if (!active) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#64748b"; } }}
              >
                <span style={{ fontSize: 16 }}>{item.icon}</span>
                {item.label}
              </button>
            );
          })}
        </div>

        {/* User */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ fontSize: 14, color: "#64748b", fontWeight: 500 }}>
            Hi, <span style={{ color: "#1e293b", fontWeight: 700 }}>{user.name?.split(" ")[0]}</span>
          </div>
          <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 800, color: "#fff", cursor: "pointer" }}
            onClick={() => router.push("/learn/profile")}>
            {user.name?.[0]?.toUpperCase()}
          </div>
          <NotificationBell />
          <button onClick={() => { clearAuth(); router.push("/login"); }}
            style={{ fontSize: 13, color: "#94a3b8", background: "none", border: "1px solid #e2e8f0", padding: "7px 14px", borderRadius: 9, cursor: "pointer", fontWeight: 500, transition: "all 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "#fca5a5"; e.currentTarget.style.color = "#ef4444"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "#e2e8f0"; e.currentTarget.style.color = "#94a3b8"; }}
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Page content */}
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>
        {children}
      </div>
    </div>
  );
}