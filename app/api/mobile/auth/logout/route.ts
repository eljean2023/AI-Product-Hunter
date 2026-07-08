import { NextRequest, NextResponse } from "next/server";
import { getMobileSession } from "../../../../../lib/auth/mobile-session";
import { revokeMobileRefreshToken } from "../../../../../lib/auth/mobile-tokens";

interface LogoutBody {
  refreshToken?: string;
}

export async function POST(request: NextRequest) {
  const session = await getMobileSession(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  // Body is optional: the current mobile client's logout() call sends none (see
  // src/api/auth.api.ts in the mobile repo). revokeMobileRefreshToken() falls back to revoking
  // every active refresh token for this user when no specific one is given.
  let body: LogoutBody = {};
  try {
    body = await request.json();
  } catch {
    // No/invalid body is fine here — fall back to revoking all of this user's tokens.
  }

  await revokeMobileRefreshToken(session.userId, body.refreshToken);

  return NextResponse.json({ ok: true });
}
