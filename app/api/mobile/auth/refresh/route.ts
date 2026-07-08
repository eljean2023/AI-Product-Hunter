import { NextRequest, NextResponse } from "next/server";
import { rotateMobileSession } from "../../../../../lib/auth/mobile-tokens";

interface RefreshBody {
  refreshToken?: string;
}

// No auth required here — the refresh token itself is the credential (the access token may
// already be expired, which is the whole reason the client is calling this). See
// rotateMobileSession() for the rotate-on-use behavior.
export async function POST(request: NextRequest) {
  let body: RefreshBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (!body.refreshToken) {
    return NextResponse.json({ error: "Missing refreshToken." }, { status: 400 });
  }

  const rotated = await rotateMobileSession(body.refreshToken);
  if (!rotated) {
    return NextResponse.json({ error: "Invalid or expired refresh token" }, { status: 401 });
  }

  return NextResponse.json(rotated);
}
