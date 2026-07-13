import { timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { getDueFollowUpReminders } from "../../../../lib/leads/queries";
import { notifyFollowUpDue } from "../../../../lib/notifications/send";

// Same constant-time-compare CRON_SECRET pattern as app/api/cron/platform-events/route.ts —
// see that file for the full rationale (fail closed on an unset secret, guard mismatched
// lengths before timingSafeEqual throws on them).
function isAuthorizedCronRequest(authHeader: string | null): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  if (!authHeader) return false;

  const expected = Buffer.from(`Bearer ${secret}`);
  const actual = Buffer.from(authHeader);
  if (expected.length !== actual.length) return false;
  return timingSafeEqual(expected, actual);
}

// Vercel-Cron-triggered (see vercel.json). Schedule is currently "0 6 * * *" (once daily) to
// stay within the Vercel Hobby plan's 1-run/day cron limit; switch back to "*/15 * * * *" in
// vercel.json once on Vercel Pro for near-real-time delivery — this route's logic is unchanged
// either way, it just processes whatever's due on each invocation. Emails ONLY the lead's assigned member — never
// company-wide/admin, who already gets company-wide visibility via the dashboard's "Today's
// Follow-ups" widget (app/dashboard/_components/todays-followups.tsx). Exactly-once delivery
// per scheduled follow-up is enforced by Lead.followUpReminderSentAt: set right after a
// successful send here, reset to null by updateSalesWorkflowAction whenever followUpAt itself
// changes (see app/dashboard/leads/[id]/actions.ts) — so rescheduling re-arms one future
// reminder instead of silently going quiet, and a transient send failure gets retried on the
// next cron tick since the marker is only set on success.
export async function GET(request: NextRequest) {
  if (!isAuthorizedCronRequest(request.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const dueLeads = await getDueFollowUpReminders();

  let sentCount = 0;
  let failedCount = 0;
  for (const lead of dueLeads) {
    if (!lead.assignedTo || !lead.company || !lead.followUpAt) continue;
    try {
      await notifyFollowUpDue({
        id: lead.id,
        name: lead.name,
        nextAction: lead.nextAction,
        followUpAt: lead.followUpAt,
        companyId: lead.company.id,
        assignedTo: lead.assignedTo,
        companyTimezone: lead.company.timezone,
      });
      await prisma.lead.update({ where: { id: lead.id }, data: { followUpReminderSentAt: new Date() } });
      sentCount += 1;
    } catch (err) {
      failedCount += 1;
      console.error(`[followup-reminders] Failed to notify for lead ${lead.id}:`, err);
    }
  }

  return NextResponse.json({ ok: true, checked: dueLeads.length, sent: sentCount, failed: failedCount });
}
