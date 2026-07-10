import { requireAdmin } from "../../../../lib/auth/session";
import { prisma } from "../../../../lib/prisma";
import { isTrialActive } from "../../../../lib/subscriptions/trial";
import { getEmailDailyLimitForPlan, TRIAL_EMAIL_DAILY_LIMIT } from "../../../../lib/subscriptions/email-limits";
import { getEmailUsageToday } from "../../../../lib/marketing/send-bulk-email";
import { Badge } from "../../../../components/ui/badge";
import { EmailSenderForm } from "./_components/email-sender-form";

export default async function EmailSenderPage() {
  const session = await requireAdmin();
  const companyId = session.user.companyId;

  const company = await prisma.company.findUnique({
    where: { id: companyId },
    select: { subscriptionPlanCode: true, subscriptionStatus: true, trialEndsAt: true },
  });
  const trialActive = company ? isTrialActive(company) : false;
  const limit = trialActive ? TRIAL_EMAIL_DAILY_LIMIT : getEmailDailyLimitForPlan(company?.subscriptionPlanCode ?? "FREE");

  const [usage, recentLogs] = await Promise.all([
    getEmailUsageToday(companyId, limit),
    prisma.emailLog.findMany({ where: { companyId }, orderBy: { createdAt: "desc" }, take: 10 }),
  ]);

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">Email Sender</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Send a personalized email to a list of prospects. Each recipient gets their own individual email — no one sees
          the others on the list.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-emerald-500/10 dark:bg-slate-950/80">
        <EmailSenderForm usage={usage} />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-emerald-500/10 dark:bg-slate-950/80">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">Recent sends</h2>

        {recentLogs.length === 0 ? (
          <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">No emails sent yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800 dark:text-slate-500">
                  <th className="py-2 pr-4 font-medium">Recipient</th>
                  <th className="py-2 pr-4 font-medium">Subject</th>
                  <th className="py-2 pr-4 font-medium">Status</th>
                  <th className="py-2 pr-0 font-medium">Sent</th>
                </tr>
              </thead>
              <tbody>
                {recentLogs.map((log) => (
                  <tr key={log.id} className="border-b border-slate-100 last:border-0 dark:border-slate-900">
                    <td className="py-2 pr-4 text-slate-600 dark:text-slate-400">{log.recipient}</td>
                    <td className="max-w-[16rem] truncate py-2 pr-4 text-slate-600 dark:text-slate-400">{log.subject}</td>
                    <td className="py-2 pr-4">
                      <Badge
                        variant={log.status === "SENT" ? "success" : log.status === "PENDING" ? "neutral" : "warning"}
                        className={
                          log.status === "FAILED" ? "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300" : undefined
                        }
                      >
                        {log.status}
                      </Badge>
                    </td>
                    <td className="py-2 pr-0 text-slate-500">{log.sentAt ? log.sentAt.toLocaleString() : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
