import type { NextAuthConfig } from "next-auth";

// Edge-safe config: consumed directly by middleware.ts, so it must never import
// Node-only code (bcrypt, Prisma). The Credentials provider itself is only
// registered in auth.ts, which runs in the Node runtime.
export const authConfig: NextAuthConfig = {
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const isProtected = request.nextUrl.pathname.startsWith("/dashboard");
      if (!isProtected) return true;
      return Boolean(auth?.user);
    },
    jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.companyId = user.companyId;
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.sub ?? "";
      session.user.role = token.role ?? "USER";
      session.user.companyId = token.companyId ?? "";
      return session;
    },
  },
};
