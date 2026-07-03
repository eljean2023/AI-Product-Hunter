import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { Prisma } from "../../../generated/prisma/client";
import { isDatabaseUrlConfigured, isEmailConfigured, isAuthSecretConfigured } from "../../../lib/env-check";

type CheckStatus = "ok" | "warn" | "fail";

interface Check {
  status: CheckStatus;
  message: string;
}

// Unauthenticated by design (mirrors the public lead-intake endpoint's threat model): it
// reports configuration/connectivity state, never secret values or stack traces, so it's
// safe to hit from an uptime monitor without exposing infrastructure details to the public.
export async function GET() {
  const checks: Record<string, Check> = {};

  const databaseUrlConfigured = isDatabaseUrlConfigured();
  checks.databaseUrlConfigured = databaseUrlConfigured
    ? { status: "ok", message: "DATABASE_URL is set." }
    : {
        status: "fail",
        message: "DATABASE_URL is not set. Add it in your hosting provider's environment variables and redeploy.",
      };

  let databaseReachable = false;
  if (databaseUrlConfigured) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      databaseReachable = true;
      checks.databaseReachable = { status: "ok", message: "Database connection succeeded." };
    } catch (err) {
      checks.databaseReachable = { status: "fail", message: describeDbError(err) };
    }
  } else {
    checks.databaseReachable = { status: "fail", message: "Skipped — DATABASE_URL is not configured." };
  }

  if (databaseReachable) {
    try {
      await prisma.company.findFirst();
      checks.schemaReady = { status: "ok", message: "Required tables are present." };
    } catch (err) {
      checks.schemaReady = { status: "fail", message: describeDbError(err) };
    }
  } else {
    checks.schemaReady = { status: "fail", message: "Skipped — database is not reachable." };
  }

  checks.authSecretConfigured = isAuthSecretConfigured()
    ? { status: "ok", message: "AUTH_SECRET is set." }
    : {
        status: "fail",
        message:
          "AUTH_SECRET is not set. Login and registration will fail at request time. Add it in your hosting provider's environment variables (Production scope) and redeploy.",
      };

  checks.emailConfigured = isEmailConfigured()
    ? { status: "ok", message: "RESEND_API_KEY and FROM_EMAIL are set — notifications are sent for real." }
    : {
        status: "warn",
        message:
          "RESEND_API_KEY and/or FROM_EMAIL are not set — notifications are only logged to the console, not sent. Optional for local dev, recommended for production.",
      };

  const critical = [checks.databaseUrlConfigured, checks.databaseReachable, checks.schemaReady, checks.authSecretConfigured];
  const overallStatus: CheckStatus = critical.some((c) => c.status === "fail")
    ? "fail"
    : Object.values(checks).some((c) => c.status === "warn")
      ? "warn"
      : "ok";

  return NextResponse.json(
    { status: overallStatus, checks },
    { status: overallStatus === "fail" ? 503 : 200 },
  );
}

function describeDbError(err: unknown): string {
  if (err instanceof Prisma.PrismaClientInitializationError) {
    const detail = err.message
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .pop();
    return `Database unreachable (${err.errorCode ?? "unknown error code"}): ${detail ?? err.message}. Check host/port/credentials and that the database allows connections from this environment.`;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2021") {
      return "Database is reachable but required tables are missing — migrations haven't been applied. Run `prisma migrate deploy` against DATABASE_URL.";
    }
    return `Database query failed (${err.code}): ${err.message}`;
  }

  return `Unexpected error: ${err instanceof Error ? err.message : String(err)}`;
}
