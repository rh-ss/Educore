"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { getUser } from "@/lib/auth";

export default function NotificationBell() {
  const router  = useRouter();
  const user    = getUser();
  const dropRef = useRef<HTMLDivElement>(null);

  const [notifs,  setNotifs]  = useState<any[]>([]);
  const [unread,  setUnread]  = useState(0);
  const [open,    setOpen]    = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchNotifs = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await api.get("/api/notifications");
      setNotifs(res.data.notifications || []);
      setUnread(res.data.unread        || 0);
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  useEffect(() => {
    fetchNotifs();
    // Poll every 30 seconds
    const interval = setInterval(fetchNotifs, 30000);
    return () => clearInterval(interval);
  }, []);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const markAllRead = async () => {
    try {
      await api.patch("/api/notifications/read-all");
      setNotifs(n => n.map(x => ({ ...x, is_read: true })));
      setUnread(0);
    } catch { /* silent */ }
  };

  const markRead = async (id: string) => {
    try {
      await api.patch(`/api/notifications/${id}/read`);
      setNotifs(n => n.map(x => x.id === id ? { ...x, is_read: true } : x));
      setUnread(u => Math.max(0, u - 1));
    } catch { /* silent */ }
  };

  if (!user) return null;

  return (
    <div ref={dropRef} style={{ position: "relative" }}>
      {/* Bell button */}
      <button
        onClick={() => { setOpen(!open); if (!open) fetchNotifs(); }}
        style={{ position: "relative", background: "none", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, width: 38, height: 38, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: 18, transition: "all 0.2s" }}
        onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.08)")}
        onMouseLeave={e => (e.currentTarget.style.background = "none")}
      >
        🔔
        {unread > 0 && (
          <div style={{ position: "absolute", top: -4, right: -4, width: 18, height: 18, borderRadius: "50%", background: "#ef4444", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 800, color: "#fff", border: "2px solid #050816" }}>
            {unread > 9 ? "9+" : unread}
          </div>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div style={{ position: "absolute", top: 46, right: 0, width: 360, background: "#fff", borderRadius: 18, boxShadow: "0 20px 60px rgba(0,0,0,0.15)", border: "1px solid #e2e8f0", zIndex: 1000, overflow: "hidden" }}>

          {/* Header */}
          <div style={{ padding: "16px 20px", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <span style={{ fontSize: 15, fontWeight: 700, color: "#1e293b" }}>Notifications</span>
              {unread > 0 && (
                <span style={{ marginLeft: 8, fontSize: 12, background: "#eef2ff", color: "#6366f1", padding: "2px 8px", borderRadius: 999, fontWeight: 700 }}>
                  {unread} new
                </span>
              )}
            </div>
            {unread > 0 && (
              <button onClick={markAllRead}
                style={{ fontSize: 12, color: "#6366f1", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>
                Mark all read
              </button>
            )}
          </div>

          {/* List */}
          <div style={{ maxHeight: 380, overflowY: "auto" }}>
            {loading ? (
              <div style={{ padding: 24, textAlign: "center", color: "#94a3b8", fontSize: 14 }}>Loading...</div>
            ) : notifs.length === 0 ? (
              <div style={{ padding: "40px 20px", textAlign: "center" }}>
                <div style={{ fontSize: 36, marginBottom: 8 }}>🔔</div>
                <p style={{ fontSize: 14, color: "#94a3b8", margin: 0 }}>No notifications yet</p>
              </div>
            ) : notifs.map((n: any) => (
              <div
                key={n.id}
                onClick={() => markRead(n.id)}
                style={{ padding: "14px 20px", borderBottom: "1px solid #f8fafc", display: "flex", alignItems: "flex-start", gap: 12, cursor: "pointer", background: n.is_read ? "transparent" : "#f8faff", transition: "background 0.15s" }}
                onMouseEnter={e => (e.currentTarget.style.background = "#f8fafc")}
                onMouseLeave={e => (e.currentTarget.style.background = n.is_read ? "transparent" : "#f8faff")}
              >
                <div style={{ width: 38, height: 38, borderRadius: "50%", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>
                  {n.title?.includes("enroll") ? "🎓" :
                   n.title?.includes("doubt")  ? "💬" :
                   n.title?.includes("test")   ? "📝" :
                   n.title?.includes("live")   ? "📡" : "🔔"}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: n.is_read ? 500 : 700, color: "#1e293b", marginBottom: 2 }}>{n.title}</div>
                  <div style={{ fontSize: 13, color: "#64748b", lineHeight: 1.4 }}>{n.body}</div>
                  <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 4 }}>
                    {new Date(n.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </div>
                </div>
                {!n.is_read && (
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#6366f1", flexShrink: 0, marginTop: 4 }} />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}