import { redirect } from "next/navigation";
import { auth } from "./auth";

export async function requireSession() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }
  return session;
}

export async function requireAdmin() {
  const session = await requireSession();
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
    redirect("/dashboard");
  }
  return session;
}

export async function requireSuperAdmin() {
  const session = await requireSession();
  if (session.user.role !== "SUPER_ADMIN") {
    redirect("/dashboard");
  }
  return session;
}

// For pages that must stay reachable for a TRIAL/DEMO account (shown locked, with sample
// data) instead of bouncing it back to /dashboard the way requireAdmin() does. A plain
// invited USER (never DEMO — see INVITABLE_ROLES in app/dashboard/settings/team-actions.ts)
// still gets redirected away, preserving requireAdmin()'s existing behavior for that role.
export async function requireAdminOrTrialView() {
  const session = await requireSession();
  if (session.user.role === "ADMIN" || session.user.role === "SUPER_ADMIN") {
    return { session, isTrialLimited: false };
  }
  if (session.user.role === "DEMO") {
    return { session, isTrialLimited: true };
  }
  redirect("/dashboard");
}
