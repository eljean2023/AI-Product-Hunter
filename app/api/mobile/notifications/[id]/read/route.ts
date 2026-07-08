import { NextRequest, NextResponse } from "next/server";
import { getMobileSession } from "../../../../../../lib/auth/mobile-session";
import { markMobileNotificationRead } from "../../../../../../lib/mobile-notifications";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getMobileSession(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await params;
  const updated = await markMobileNotificationRead(session, id);
  if (!updated) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
