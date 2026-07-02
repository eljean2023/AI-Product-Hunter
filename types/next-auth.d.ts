import type { UserRole } from "../generated/prisma/client";

declare module "next-auth" {
  interface User {
    role: UserRole;
    companyId: string;
  }

  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      role: UserRole;
      companyId: string;
    };
  }
}

// next-auth re-exports Session/User from @auth/core/types — augmenting "next-auth"
// alone does not merge into that source declaration, so augment it directly too.
declare module "@auth/core/types" {
  interface User {
    role: UserRole;
    companyId: string;
  }

  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      role: UserRole;
      companyId: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: UserRole;
    companyId?: string;
  }
}

// next-auth/jwt re-exports JWT from @auth/core/jwt via `export *`, which does not
// merge module augmentations targeting "next-auth/jwt" — augment the source module too.
declare module "@auth/core/jwt" {
  interface JWT {
    role?: UserRole;
    companyId?: string;
  }
}
