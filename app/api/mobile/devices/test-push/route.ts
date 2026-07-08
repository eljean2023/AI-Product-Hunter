import { NextRequest, NextResponse } from "next/server";
import { getMobileSession } from "../../../../../lib/auth/mobile-session";
import { prisma } from "../../../../../lib/prisma";
import { sendPushToDevice } from "../../../../../lib/push/fcm";
import { UserRole } from "../../../../../generated/prisma/client";

// TEMPORARY debug endpoint for the FIREBASE_PRIVATE_KEY rotation investigation — delete once
// push notifications are confirmed working. Sends one real test push to the calling
// SUPER_ADMIN's own active device(s) via the existing sendPushToDevice(), and returns its
// actual result instead of requiring a Vercel log lookup.
export async function POST(request: NextRequest) {
  const session = await getMobileSession(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  if (session.role !== UserRole.SUPER_ADMIN) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const devices = await prisma.mobileDevice.findMany({
    where: { userId: session.userId, isActive: true },
    select: { id: true, fcmToken: true },
  });

  if (devices.length === 0) {
    return NextResponse.json({ error: "No active device registered for this user." }, { status: 404 });
  }

  const results = await Promise.all(
    devices.map(async (device) => ({
      deviceId: device.id,
      result: await sendPushToDevice(device, { title: "Test push", body: "Debug test — safe to ignore." }),
    })),
  );

  return NextResponse.json({ deviceCount: devices.length, results });
}
