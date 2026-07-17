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

export async function requireSuperAdmin() {
  const session = await requireSession();
  if (session.user.role !== "SUPER_ADMIN") {
    redirect("/dashboard/products");
  }
  return session;
}

// The canonical "Owner/Admin" page gate: ADMIN/SUPER_ADMIN always, and DEMO (a temporary
// pre-payment account state, not a distinct role) for as long as its trial is active — shown
// locked once the trial ends without payment, instead of being bounced to /dashboard. A plain
// invited USER (never DEMO — see INVITABLE_ROLES in app/dashboard/settings/team-actions.ts)
// still gets redirected away. isTrialLimited is derived from the company's real feature flags
// (active trial vs. expired/free), not the role alone — a DEMO account mid-trial gets full
// access, and only reads as limited once trialEndsAt has passed.
export async function requireAdminOrTrialView() {
  const session = await requireSession();
  if (session.user.role === "ADMIN" || session.user.role === "SUPER_ADMIN") {
    return { session, isTrialLimited: false };
  }
  if (session.user.role === "DEMO") {
    const flags = await getCompanyFeatureFlags(session.user.companyId);
    return { session, isTrialLimited: !flags.productDiscovery };
  }
  redirect("/dashboard/products");
}

// The server-action counterpart to requireAdminOrTrialView(): same role rule (ADMIN/SUPER_ADMIN
// always, DEMO only while its trial is active), but actions have no UI to render a "locked"
// state against, so isTrialLimited is enforced here instead of just reported. A real ADMIN/
// SUPER_ADMIN is never affected (requireAdminOrTrialView hardcodes isTrialLimited: false for
// them) — this only closes the gap where a DEMO account mid-trial could see an admin page
// (Settings/Team/Marketing/Team Performance) but every mutation on it silently redirected them.
export async function requireAdminAction() {
  const { session, isTrialLimited } = await requireAdminOrTrialView();
  if (isTrialLimited) {
    redirect("/dashboard/products");
  }
  return session;
}

// Billing/checkout must stay reachable even for a DEMO company whose trial has already expired
// — that's the only way it converts to paid — so unlike requireAdminAction() this never checks
// isTrialLimited. Only a plain Member (USER) is excluded; ADMIN/SUPER_ADMIN/DEMO all pass.
export async function requireBillingAccess() {
  const session = await requireSession();
  if (session.user.role === "USER") {
    redirect("/dashboard/products");
  }
  return session;
}
