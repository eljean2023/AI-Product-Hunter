// Next.js calls `register()` once when a server instance boots (both `next dev` and the
// deployed Node.js runtime) — this is the earliest, cheapest place to surface a
// misconfigured environment, before any request has a chance to hit a confusing DB error.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const { getMissingRequiredEnvVars, getMissingRecommendedEnvVars } = await import("./lib/env-check");

  const missingRequired = getMissingRequiredEnvVars();
  if (missingRequired.length > 0) {
    console.error(
      `[startup] Missing required environment variable(s): ${missingRequired.join(", ")}.\n` +
        "  The app will still start, but any feature that depends on these will fail at\n" +
        "  request time instead of here. See README.md > Environment variables for what each\n" +
        "  one does and add it in your hosting provider's project settings, then redeploy.",
    );
  }

  const missingRecommended = getMissingRecommendedEnvVars();
  if (missingRecommended.length > 0) {
    console.warn(
      `[startup] Missing optional environment variable(s): ${missingRecommended.join(", ")}.\n` +
        "  Email notifications (password resets, hot-lead/demo-booking alerts) will be logged\n" +
        "  to the console instead of actually sent until these are configured.",
    );
  }

  if (missingRequired.length === 0 && missingRecommended.length === 0) {
    console.log("[startup] All required and recommended environment variables are configured.");
  }
}
