import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "./auth.config";
import { verifyCredentials, RateLimitedSignInError } from "./credentials";
import { loginSchema } from "../validation/auth.schemas";
import { prisma } from "../prisma";
import { checkRateLimit, getClientIp } from "../leads/rate-limit";
import { ActivityType } from "../../generated/prisma/client";

export const { auth, signIn, signOut, handlers } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: {},
        password: {},
      },
      async authorize(credentials, request) {
        // Covers every path into this provider — the loginAction/registerAction server
        // actions (app/(auth)/actions.ts) and a direct POST to
        // /api/auth/callback/credentials both funnel through here, so this one check is
        // enough to brute-force-protect sign-in regardless of entry point. Counts every
        // attempt (not just failures), matching the same abuse-prevention pattern already
        // used for the public lead-intake API.
        const ip = getClientIp(request.headers);
        const rateLimit = checkRateLimit(`login:${ip}`);
        if (!rateLimit.allowed) {
          throw new RateLimitedSignInError();
        }

        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const user = await verifyCredentials(parsed.data);
        if (!user) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          companyId: user.companyId,
          mustChangePassword: user.mustChangePassword,
        };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    // authConfig's jwt callback (edge-safe, no Prisma) only sets role/companyId/mustChangePassword
    // at sign-in. Overridden here (Node runtime) to re-read them from the DB on every token
    // refresh, so a role change from a Stripe webhook (DEMO -> ADMIN on subscription activation),
    // or an admin resetting someone's password (mustChangePassword back to true), takes effect on
    // the user's next request instead of requiring a fresh sign-in.
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.companyId = user.companyId;
        token.mustChangePassword = user.mustChangePassword;

        // Fire-and-forget: records "Last login" for the Team Member Details page without
        // blocking sign-in on it (same pattern as this codebase's notification sends never
        // blocking their triggering action).
        prisma.activityLog
          .create({
            data: {
              companyId: user.companyId,
              userId: user.id,
              type: ActivityType.USER_LOGIN,
              message: `${user.name} signed in.`,
            },
          })
          .catch((err) => console.error("[auth] Failed to log USER_LOGIN activity:", err));
      } else if (token.sub) {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.sub },
          select: { role: true, companyId: true, deactivatedAt: true, mustChangePassword: true },
        });
        if (dbUser) {
          token.role = dbUser.role;
          token.companyId = dbUser.companyId;
          // Ends a removed collaborator's access on their next request instead of waiting for
          // the JWT to expire — same query this callback already runs, one extra field.
          token.deactivated = dbUser.deactivatedAt !== null;
          token.mustChangePassword = dbUser.mustChangePassword;
        }
      }
      return token;
    },
  },
});
