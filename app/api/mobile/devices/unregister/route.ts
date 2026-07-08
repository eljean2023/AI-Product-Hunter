import { NextRequest, NextResponse } from "next/server";
import { getMobileSession } from "../../../../../lib/auth/mobile-session";
import { unregisterDeviceSchema } from "../../../../../lib/validation/mobile.schemas";
import { prisma } from "../../../../../lib/prisma";

// Soft-disables the matching MobileDevice row (same pattern as the existing push-subscribe
// DELETE), scoped to the authenticated userId so one user can never deactivate another's
// device. Keyed on deviceId rather than fcmToken, so this still works even if the token
// rotated since the device was registered.
export async function POST(request: NextRequest) {
  const session = await getMobileSession(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = unregisterDeviceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid payload." }, { status: 400 });
  }

  await prisma.mobileDevice.updateMany({
    where: { deviceId: parsed.data.deviceId, userId: session.userId },
    data: { isActive: false },
  });

  return NextResponse.json({ ok: true });
}
