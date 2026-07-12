import { NextRequest, NextResponse } from "next/server";
import { loginSchema } from "../../../../../lib/validation/auth.schemas";
import { verifyCredentials } from "../../../../../lib/auth/credentials";
import { issueMobileSession } from "../../../../../lib/auth/mobile-tokens";
import { checkRateLimit, getClientIp } from "../../../../../lib/leads/rate-limit";

// Mobile equivalent of the web Credentials sign-in — same loginSchema, same verifyCredentials()
// used by auth.ts's authorize(), so there is exactly one place email+password is checked for
// the whole app. What's different from the web flow is only the transport: this hands back a
// short-lived access token + rotating refresh token in the JSON body instead of setting a
// Set-Cookie session cookie, since a mobile client has no cookie jar.
export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rateLimit = checkRateLimit(ip);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds ?? 60) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid payload." }, { status: 400 });
  }

  const user = await verifyCredentials(parsed.data);
  if (!user) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  }

  const session = await issueMobileSession(user);
  return NextResponse.json(session);
}
