import { NextRequest, NextResponse } from "next/server";
import { getMobileSession } from "../../../../../lib/auth/mobile-session";
import { registerDeviceSchema } from "../../../../../lib/validation/mobile.schemas";
import { prisma } from "../../../../../lib/prisma";
import { PushPlatformType } from "../../../../../generated/prisma/client";
import { getClientIp } from "../../../../../lib/leads/rate-limit";

// Upserts a MobileDevice row keyed on deviceId (a stable per-installation identifier, not the
// FCM token, which rotates — see the field notes on MobileDevice in schema.prisma). userId/
// companyId always come from the authenticated session, never the request body. This is the
// same call used both for first-time registration and for periodic re-registration when the FCM
// token rotates (mirrors the upsert-by-endpoint pattern already used in
// app/api/push/subscribe/route.ts, keyed on deviceId instead of endpoint here).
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

  const parsed = registerDeviceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid payload." }, { status: 400 });
  }

  const { deviceId, fcmToken, platform, appVersion, deviceName } = parsed.data;
  const platformType = platform === "ios" ? PushPlatformType.IOS : PushPlatformType.ANDROID;
  const lastIp = getClientIp(request.headers);

  await prisma.mobileDevice.upsert({
    where: { deviceId },
    update: {
      userId: session.userId,
      companyId: session.companyId,
      platform: platformType,
      fcmToken,
      appVersion,
      deviceName: deviceName ?? null,
      lastSeen: new Date(),
      lastIp,
      isActive: true,
    },
    create: {
      deviceId,
      userId: session.userId,
      companyId: session.companyId,
      platform: platformType,
      fcmToken,
      appVersion,
      deviceName: deviceName ?? null,
      lastIp,
    },
  });

  return NextResponse.json({ ok: true });
}
