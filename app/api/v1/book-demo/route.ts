import { NextRequest, NextResponse } from "next/server";
import { bookDemoSchema } from "../../../../lib/marketing/contact.schemas";
import { sendBookDemoRequestEmail } from "../../../../lib/notifications/send";
import { checkRateLimit, getClientIp } from "../../../../lib/leads/rate-limit";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rateLimit = checkRateLimit(ip);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds ?? 60) } },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = bookDemoSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid payload." }, { status: 400 });
  }

  const data = parsed.data;

  // Honeypot tripped: a bot filled a field real users never see. Report success so the
  // bot gets no signal to adjust its behavior, without ever sending an email.
  if (data.website) {
    console.warn(`[book-demo] Honeypot triggered from ip=${ip}; discarding submission.`);
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  const result = await sendBookDemoRequestEmail({
    name: data.name,
    email: data.email,
    companyName: data.companyName,
    phone: data.phone,
    preferredDate: data.preferredDate,
    preferredTime: data.preferredTime,
    message: data.message,
  });

  if (!result.ok) {
    console.error("[book-demo] Failed to send demo request email:", result.error);
    return NextResponse.json({ error: "Failed to send your request. Please try again." }, { status: 500 });
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
