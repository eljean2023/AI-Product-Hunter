import { redirect } from "next/navigation";
import { auth } from "./auth";
import { getCompanyFeatureFlags } from "../subscriptions/features";

export async function requireSession() {
  const session = await auth();
  if (!session?.user || session.user.deactivated) {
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

// For pages that must stay reachable for a DEMO-role account (shown locked once its trial has
// ended, full access while trialing) instead of bouncing it back to /dashboard the way
// requireAdmin() does. A plain invited USER (never DEMO — see INVITABLE_ROLES in
// app/dashboard/settings/team-actions.ts) still gets redirected away, preserving
// requireAdmin()'s existing behavior for that role. isTrialLimited is derived from the
// company's real feature flags (active trial vs. expired/free), not the role alone — a DEMO
// account mid-trial gets full access, and only reads as limited once trialEndsAt has passed.
export async function requireAdminOrTrialView() {
  const session = await requireSession();
  if (session.user.role === "ADMIN" || session.user.role === "SUPER_ADMIN") {
    return { session, isTrialLimited: false };
  }
  if (session.user.role === "DEMO") {
    const flags = await getCompanyFeatureFlags(session.user.companyId);
    return { session, isTrialLimited: !flags.leadManagement };
  }
  redirect("/dashboard");
}
