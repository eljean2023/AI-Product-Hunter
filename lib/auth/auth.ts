import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "./auth.config";
import { verifyPassword } from "./password";
import { loginSchema } from "../validation/auth.schemas";
import { prisma } from "../prisma";

export const { auth, signIn, signOut, handlers } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: {},
        password: {},
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email },
        });
        if (!user) return null;

        const isValidPassword = await verifyPassword(parsed.data.password, user.passwordHash);
        if (!isValidPassword) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          companyId: user.companyId,
        };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    // authConfig's jwt callback (edge-safe, no Prisma) only sets role/companyId at sign-in.
    // Overridden here (Node runtime) to re-read them from the DB on every token refresh, so a
    // role change from a PayPal webhook (DEMO -> ADMIN on subscription activation) takes
    // effect on the user's next request instead of requiring a fresh sign-in.
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.companyId = user.companyId;
      } else if (token.sub) {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.sub },
          select: { role: true, companyId: true },
        });
        if (dbUser) {
          token.role = dbUser.role;
          token.companyId = dbUser.companyId;
        }
      }
      return token;
    },
  },
});
