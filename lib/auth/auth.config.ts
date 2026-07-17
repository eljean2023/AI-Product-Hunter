import type { NextAuthConfig } from "next-auth";
import { NextResponse } from "next/server";

// Edge-safe config: consumed directly by middleware.ts, so it must never import
// Node-only code (bcrypt, Prisma). The Credentials provider itself is only
// registered in auth.ts, which runs in the Node runtime.
export const authConfig: NextAuthConfig = {
  // Required behind a reverse proxy (this app has no NEXTAUTH_URL/AUTH_URL set — see
  // getAppUrl() in lib/url.ts for the same host-inference problem hit before).
  // Without this, Auth.js can resolve the wrong origin when building redirect URLs like the
  // one signOut() uses, which is what causes sign-out to land on a broken/404 URL in prod.
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      if (!pathname.startsWith("/dashboard")) return true;
      if (!auth?.user) return false;

      // Blocks dashboard/leads/settings access for an account still on its admin-issued
      // temporary password (see createTeamMemberAction) until it visits change-password —
      // the single chokepoint for every /dashboard/* route, so no per-page gate is needed.
      const onChangePasswordPage = pathname === "/dashboard/change-password";
      if (auth.user.mustChangePassword && !onChangePasswordPage) {
        return NextResponse.redirect(new URL("/dashboard/change-password", request.nextUrl));
      }
      if (!auth.user.mustChangePassword && onChangePasswordPage) {
        return NextResponse.redirect(new URL("/dashboard/products", request.nextUrl));
      }
      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.companyId = user.companyId;
        token.mustChangePassword = user.mustChangePassword;
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.sub ?? "";
      session.user.role = token.role ?? "USER";
      session.user.companyId = token.companyId ?? "";
      session.user.deactivated = token.deactivated ?? false;
      session.user.mustChangePassword = token.mustChangePassword ?? false;
      return session;
    },
  },
};
