import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";

const handler = NextAuth({
  providers: [
    GoogleProvider({
      clientId:     process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],

  callbacks: {
    async signIn({ user, account }: any) {
      if (account?.provider !== "google") return true;

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:5000";

      try {
        const res = await fetch(`${apiUrl}/api/auth/google`, {
          method:  "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email:    user.email,
            name:     user.name,
            avatar:   user.image,
            googleId: account.providerAccountId,
          }),
        });

        if (!res.ok) {
          const err = await res.text();
          console.error("Backend Google auth failed:", res.status, err);
          return false;
        }

        const data = await res.json();
        user.accessToken  = data.accessToken;
        user.refreshToken = data.refreshToken;
        user.dbUser       = data.user;
        return true;

      } catch (err: any) {
        console.error("Google signin fetch error:", err.message);
        // If backend is down, still allow sign in but without tokens
        // This prevents AccessDenied when backend is temporarily down
        return "/login?error=BackendDown";
      }
    },

    async jwt({ token, user }: any) {
      if (user?.accessToken) {
        token.accessToken  = user.accessToken;
        token.refreshToken = user.refreshToken;
        token.dbUser       = user.dbUser;
      }
      return token;
    },

    async session({ session, token }: any) {
      if (token.accessToken) {
        session.accessToken  = token.accessToken;
        session.refreshToken = token.refreshToken;
        session.dbUser       = token.dbUser;
      }
      return session;
    },
  },

  pages: {
    signIn: "/login",
    error:  "/login",
  },

  secret: process.env.NEXTAUTH_SECRET || "educoresecret2026",
});

export { handler as GET, handler as POST };