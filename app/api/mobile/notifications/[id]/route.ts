import { NextRequest, NextResponse } from "next/server";
import { getMobileSession } from "../../../../../lib/auth/mobile-session";
import { getMobileNotification } from "../../../../../lib/mobile-notifications";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getMobileSession(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await params;
  const notification = await getMobileNotification(session, id);
  if (!notification) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  return NextResponse.json({ notification });
}
