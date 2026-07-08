import { cert, getApps, initializeApp } from "firebase-admin/app";
import { NextRequest, NextResponse } from "next/server";
import { getMobileSession } from "../../../../../lib/auth/mobile-session";
import { prisma } from "../../../../../lib/prisma";
import { sendPushToDevice } from "../../../../../lib/push/fcm";
import { UserRole } from "../../../../../generated/prisma/client";

// TEMPORARY debug endpoint for the FIREBASE_PRIVATE_KEY rotation investigation — delete once
// push notifications are confirmed working. Sends one real test push to the calling
// SUPER_ADMIN's own active device(s) via the existing sendPushToDevice(), and returns its
// actual result instead of requiring a Vercel log lookup.

// TEMPORARY — reproduces getFirebaseApp()'s own env-var check and cert()/initializeApp() call
// (lib/push/fcm.ts) in complete isolation, purely to surface whichever exception that function
// normally swallows into `{ ok: false, reason: "not_configured" }`. Does not call into fcm.ts
// and does not change its behavior; only reads the same three env vars it reads.
function diagnoseFirebaseAdmin(): Record<string, unknown> {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKeyRaw = process.env.FIREBASE_PRIVATE_KEY;
  const privateKey = privateKeyRaw?.replace(/\\n/g, "\n");

  const missingEnvVars = [
    !projectId && "FIREBASE_PROJECT_ID",
    !clientEmail && "FIREBASE_CLIENT_EMAIL",
    !privateKeyRaw && "FIREBASE_PRIVATE_KEY",
  ].filter((v): v is string => Boolean(v));

  if (missingEnvVars.length > 0) {
    return { configured: false, missingEnvVars };
  }

  try {
    const [existing] = getApps();
    if (!existing) {
      initializeApp({ credential: cert({ projectId: projectId!, clientEmail: clientEmail!, privateKey: privateKey! }) });
    }
    return { configured: true, projectId, clientEmail };
  } catch (err) {
    return {
      configured: false,
      projectId,
      clientEmail,
      privateKeyPrefix: privateKey?.slice(0, 30),
      privateKeyLength: privateKey?.length,
      initError: {
        name: err instanceof Error ? err.name : typeof err,
        code: (err as { code?: string })?.code ?? null,
        message: err instanceof Error ? err.message : String(err),
        stack: err instanceof Error ? err.stack : undefined,
      },
    };
  }
}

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

  const firebaseDiagnostics = diagnoseFirebaseAdmin();

  const results = await Promise.all(
    devices.map(async (device) => ({
      deviceId: device.id,
      result: await sendPushToDevice(device, { title: "Test push", body: "Debug test — safe to ignore." }),
    })),
  );

  return NextResponse.json({ deviceCount: devices.length, results, firebaseDiagnostics });
}
