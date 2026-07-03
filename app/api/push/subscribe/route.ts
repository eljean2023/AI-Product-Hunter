import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../lib/auth/auth";
import { prisma } from "../../../../lib/prisma";
import { PushPlatformType, PushSubscriptionStatus } from "../../../../generated/prisma/client";

interface SubscribeBody {
  endpoint?: string;
  keys?: { auth?: string; p256dh?: string };
  platformType?: string;
}

// Registers (or reactivates) a browser's Web Push subscription against the signed-in
// user/company, so notifyHotLead's universal push broadcast has a device to reach.
// Called from the client right after `pushManager.subscribe()` resolves.
export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: SubscribeBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const { endpoint, keys, platformType } = body;
  if (!endpoint || !keys?.auth || !keys?.p256dh) {
    return NextResponse.json({ error: "Missing endpoint or keys." }, { status: 400 });
  }
  if (platformType !== "IOS" && platformType !== "ANDROID") {
    return NextResponse.json({ error: "platformType must be IOS or ANDROID." }, { status: 400 });
  }

  await prisma.universalPushSubscription.upsert({
    where: { endpoint },
    update: {
      authKey: keys.auth,
      p256dhKey: keys.p256dh,
      platformType: platformType as PushPlatformType,
      status: PushSubscriptionStatus.ACTIVE,
      userId: session.user.id,
      companyId: session.user.companyId,
    },
    create: {
      endpoint,
      authKey: keys.auth,
      p256dhKey: keys.p256dh,
      platformType: platformType as PushPlatformType,
      userId: session.user.id,
      companyId: session.user.companyId,
    },
  });

  return NextResponse.json({ ok: true });
}

// Marks a subscription DISABLED (soft-delete) so it stops receiving broadcasts, e.g.
// when the user disables notifications or the browser drops the subscription.
export async function DELETE(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: { endpoint?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (!body.endpoint) {
    return NextResponse.json({ error: "Missing endpoint." }, { status: 400 });
  }

  await prisma.universalPushSubscription.updateMany({
    where: { endpoint: body.endpoint, companyId: session.user.companyId },
    data: { status: PushSubscriptionStatus.DISABLED },
  });

  return NextResponse.json({ ok: true });
}
