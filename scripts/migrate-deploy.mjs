#!/usr/bin/env node
// Runs before `next build` in production so the deployed app never serves traffic against
// an out-of-date schema. Always uses `prisma migrate deploy` — the non-interactive,
// production-safe command that only applies already-committed migrations. Never
// `migrate dev`, which can prompt for input and generate/reset schema, both unsafe here.
import { execSync } from "node:child_process";

if (!process.env.DATABASE_URL) {
  console.warn(
    "[migrate-deploy] DATABASE_URL is not set — skipping `prisma migrate deploy`.\n" +
      "  The build will continue so the rest of the app (marketing pages, auth, etc.) can still\n" +
      "  deploy, but every database-backed feature will fail until DATABASE_URL is configured\n" +
      "  for this environment (see README.md > Environment variables) and this deployment is\n" +
      "  redeployed. /api/health will report this clearly once the app is live.",
  );
  process.exit(0);
}

if (process.env.SKIP_MIGRATE_ON_BUILD === "true") {
  console.warn("[migrate-deploy] SKIP_MIGRATE_ON_BUILD=true — skipping `prisma migrate deploy` for this build.");
  process.exit(0);
}

try {
  console.log("[migrate-deploy] Running `prisma migrate deploy`...");
  execSync("npx prisma migrate deploy", { stdio: "inherit" });
  console.log("[migrate-deploy] Migrations applied successfully.");
} catch {
  console.error(
    "[migrate-deploy] `prisma migrate deploy` failed — failing the build instead of deploying a\n" +
      "  version of the app that would run against an unmigrated/unreachable database.\n" +
      "  Common causes: DATABASE_URL points at an unreachable host from this build environment,\n" +
      "  credentials are wrong, or a migration in prisma/migrations/ conflicts with the database's\n" +
      "  current state. If this build environment genuinely cannot reach the database (e.g. an IP\n" +
      "  allowlist that excludes your host's build machines), set SKIP_MIGRATE_ON_BUILD=true and run\n" +
      "  `prisma migrate deploy` manually against DATABASE_URL instead.",
  );
  process.exit(1);
}
