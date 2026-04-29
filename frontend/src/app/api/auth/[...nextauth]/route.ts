import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";

const authOptions = {
  providers: [
    GoogleProvider({
      clientId:     process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],

  callbacks: {
    async signIn({ user, account }: any) {
      if (account?.provider === "google") {
        try {
          const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/auth/google`,
            {
              method:  "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                email:    user.email,
                name:     user.name,
                avatar:   user.image,
                googleId: account.providerAccountId,
              }),
            }
          );
          if (!res.ok) return false;
          const data = await res.json();
          user.accessToken  = data.accessToken;
          user.refreshToken = data.refreshToken;
          user.dbUser       = data.user;
          return true;
        } catch (err) {
          console.error("Google signin error:", err);
          return false;
        }
      }
      return true;
    },

    async jwt({ token, user }: any) {
      if (user) {
        token.accessToken  = user.accessToken;
        token.refreshToken = user.refreshToken;
        token.dbUser       = user.dbUser;
      }
      return token;
    },

    async session({ session, token }: any) {
      session.accessToken  = token.accessToken;
      session.refreshToken = token.refreshToken;
      session.dbUser       = token.dbUser;
      return session;
    },
  },

  pages: {
    signIn: "/login",
    error:  "/login",
  },

  secret: process.env.NEXTAUTH_SECRET || "educore-nextauth-secret-2026",
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };