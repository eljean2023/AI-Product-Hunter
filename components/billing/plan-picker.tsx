import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { getDictionary, type Locale } from "../../utils/languages";
import { formatPlanPrice } from "../../lib/pricing/formatPlanPrice";
import { cn } from "../../lib/cn";

export interface PlanPickerPlan {
  code: string;
  name: string;
  monthlyPrice: number;
  setupFee: number;
  currency: string;
  maxUsers: number | null;
  smsEnabled: boolean;
  whatsappEnabled: boolean;
  apiEnabled: boolean;
}

interface PlanPickerProps {
  plans: PlanPickerPlan[];
  locale: Locale;
  currentPlanCode?: string;
  renderAction: (plan: PlanPickerPlan) => ReactNode;
}

// Single shared plan-card renderer for the billing page, the upgrade picker, and the signup
// plan preview — so the fee breakdown and feature list are defined once, not copy-pasted.
export function PlanPicker({ plans, locale, currentPlanCode, renderAction }: PlanPickerProps) {
  const { billing } = getDictionary(locale);
  const { planPicker } = billing;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {plans.map((plan) => {
        const isCurrent = plan.code === currentPlanCode;
        const total = plan.monthlyPrice + plan.setupFee;

        return (
          <div
            key={plan.code}
            className={cn(
              "rounded-2xl border p-5",
              isCurrent
                ? "border-emerald-500/50 bg-emerald-500/5"
                : "border-slate-200 dark:border-emerald-500/10 dark:bg-slate-950/80",
            )}
          >
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">{plan.name}</h3>
            {plan.setupFee > 0 ? (
              <>
                <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-50">
                  {formatPlanPrice(total, plan.currency, locale)}
                  <span className="text-sm font-normal text-slate-500"> {planPicker.dueToday}</span>
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {planPicker.setupFeePlusFirstMonth
                    .replace("{setupFee}", formatPlanPrice(plan.setupFee, plan.currency, locale))
                    .replace("{monthlyPrice}", formatPlanPrice(plan.monthlyPrice, plan.currency, locale))}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {planPicker.thenPerMonth.replace("{price}", formatPlanPrice(plan.monthlyPrice, plan.currency, locale))}
                </p>
              </>
            ) : (
              <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-50">
                {formatPlanPrice(plan.monthlyPrice, plan.currency, locale)}
                <span className="text-sm font-normal text-slate-500">{planPicker.perMonth}</span>
              </p>
            )}

            <ul className="mt-4 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                {plan.maxUsers ? planPicker.usersSuffix.replace("{count}", String(plan.maxUsers)) : planPicker.unlimitedUsers}
              </li>
              {plan.smsEnabled && (
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                  {planPicker.smsNotifications}
                </li>
              )}
              {plan.whatsappEnabled && (
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                  {planPicker.whatsappNotifications}
                </li>
              )}
              {plan.apiEnabled && (
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                  {planPicker.apiAccess}
                </li>
              )}
            </ul>

            <div className="mt-4">
              {isCurrent ? (
                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">{billing.currentPlanBadge}</span>
              ) : (
                renderAction(plan)
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
