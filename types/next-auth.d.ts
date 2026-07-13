import type { UserRole } from "../generated/prisma/client";

declare module "next-auth" {
  interface User {
    role: UserRole;
    companyId: string;
    mustChangePassword: boolean;
  }

  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      role: UserRole;
      companyId: string;
      // True once an Admin removes this collaborator (User.deactivatedAt set) — checked by
      // requireSession() to end their access promptly instead of waiting for the JWT to expire.
      deactivated?: boolean;
      // True right after an Admin creates this account with a temporary password — the
      // authorized() gate in lib/auth/auth.config.ts redirects to /dashboard/change-password
      // until it's cleared.
      mustChangePassword?: boolean;
    };
  }
}

// next-auth re-exports Session/User from @auth/core/types — augmenting "next-auth"
// alone does not merge into that source declaration, so augment it directly too.
declare module "@auth/core/types" {
  interface User {
    role: UserRole;
    companyId: string;
    mustChangePassword: boolean;
  }

  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      role: UserRole;
      companyId: string;
      // True once an Admin removes this collaborator (User.deactivatedAt set) — checked by
      // requireSession() to end their access promptly instead of waiting for the JWT to expire.
      deactivated?: boolean;
      // True right after an Admin creates this account with a temporary password — the
      // authorized() gate in lib/auth/auth.config.ts redirects to /dashboard/change-password
      // until it's cleared.
      mustChangePassword?: boolean;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: UserRole;
    companyId?: string;
    deactivated?: boolean;
    mustChangePassword?: boolean;
  }
}

// next-auth/jwt re-exports JWT from @auth/core/jwt via `export *`, which does not
// merge module augmentations targeting "next-auth/jwt" — augment the source module too.
declare module "@auth/core/jwt" {
  interface JWT {
    role?: UserRole;
    companyId?: string;
    deactivated?: boolean;
    mustChangePassword?: boolean;
  }
}
