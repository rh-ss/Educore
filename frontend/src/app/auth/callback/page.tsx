"use client";
import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { setAuth, redirectByRole } from "@/lib/auth";

export default function AuthCallback() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated" && session) {
      const dbUser       = (session as any).dbUser;
      const accessToken  = (session as any).accessToken;
      const refreshToken = (session as any).refreshToken || "";

      if (dbUser && accessToken) {
        setAuth(dbUser, accessToken, refreshToken);
        router.push(redirectByRole(dbUser.role));
      } else {
        router.push("/login");
      }
    } else if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [session, status, router]);

  return (
    <div style={{ minHeight: "100vh", background: "#050816", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ width: 48, height: 48, border: "3px solid rgba(99,102,241,0.3)", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 20px" }} />
        <p style={{ color: "rgba(226,232,240,0.6)", fontSize: 15 }}>Signing you in with Google...</p>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    </div>
  );
}