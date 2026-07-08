import { NextRequest, NextResponse } from "next/server";
import { getMobileSession } from "../../../../lib/auth/mobile-session";
import { listMobileNotifications } from "../../../../lib/mobile-notifications";

export async function GET(request: NextRequest) {
  const session = await getMobileSession(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const notifications = await listMobileNotifications(session);
  return NextResponse.json({ notifications });
}
