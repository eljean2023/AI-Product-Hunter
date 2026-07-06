"use client";

import { useState } from "react";
import { Card } from "../../../../../../components/ui/card";
import { Badge, type BadgeVariant } from "../../../../../../components/ui/badge";
import {
  suspendCustomerAction,
  reactivateCustomerAction,
  cancelCustomerAction,
  upgradeCustomerAction,
  endTrialAction,
  extendTrialAction,
  resetTrialAction,
  deleteCustomerAction,
} from "../actions";

export interface CustomerRow {
  id: string;
  name: string;
  email: string | null;
  planCode: string;
  status: string;
  currentPeriodEnd: string | null;
  lastPaymentAt: string | null;
  stripeSubscriptionId: string | null;
  trialEndsAt: string | null;
  isIncomplete: boolean;
  canDelete: boolean;
}

const STATUS_VARIANT: Record<string, BadgeVariant> = {
  ACTIVE: "success",
  TRIAL: "info",
  PAST_DUE: "warning",
  CANCELED: "neutral",
  EXPIRED: "neutral",
};

const PLAN_OPTIONS = ["FREE", "STARTER", "PROFESSIONAL"];

function formatDate(value: string | null): string {
  return value ? new Date(value).toLocaleDateString() : "—";
}

export function CustomersTable({ rows }: { rows: CustomerRow[] }) {
  const [filter, setFilter] = useState<"all" | "incomplete">("all");
  const incompleteCount = rows.filter((row) => row.isIncomplete).length;
  const visibleRows = filter === "incomplete" ? rows.filter((row) => row.isIncomplete) : rows;

  return (
    <Card>
      <div className="mb-4 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            filter === "all"
              ? "bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900"
              : "bg-slate-100 text-slate-600 dark:bg-slate-800/60 dark:text-slate-300"
          }`}
        >
          All ({rows.length})
        </button>
        <button
          type="button"
          onClick={() => setFilter("incomplete")}
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            filter === "incomplete"
              ? "bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900"
              : "bg-slate-100 text-slate-600 dark:bg-slate-800/60 dark:text-slate-300"
          }`}
        >
          Incomplete Accounts ({incompleteCount})
        </button>
      </div>
      {visibleRows.length === 0 ? (
        <p className="text-sm text-slate-500">
          {filter === "incomplete" ? "No incomplete accounts." : "No companies yet."}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800 dark:text-slate-500">
                <th className="py-2 pr-4 font-medium">Company</th>
                <th className="py-2 pr-4 font-medium">Email</th>
                <th className="py-2 pr-4 font-medium">Plan</th>
                <th className="py-2 pr-4 font-medium">Status</th>
                <th className="py-2 pr-4 font-medium">Trial Ends</th>
                <th className="py-2 pr-4 font-medium">Next Billing</th>
                <th className="py-2 pr-4 font-medium">Last Payment</th>
                <th className="py-2 pr-4 font-medium">Subscription ID</th>
                <th className="py-2 pr-0 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => (
                <tr key={row.id} className="border-b border-slate-100 last:border-0 dark:border-slate-900">
                  <td className="py-2 pr-4 text-slate-800 dark:text-slate-200">
                    <div className="flex items-center gap-2">
                      <span>{row.name}</span>
                      {row.isIncomplete && <Badge variant="warning">⚠ Incomplete</Badge>}
                    </div>
                  </td>
                  <td className="py-2 pr-4 text-slate-500">{row.email ?? "No owner assigned"}</td>
                  <td className="py-2 pr-4 text-slate-500">{row.planCode}</td>
                  <td className="py-2 pr-4">
                    <Badge variant={STATUS_VARIANT[row.status] ?? "neutral"}>{row.status}</Badge>
                  </td>
                  <td className="py-2 pr-4 text-slate-500">{formatDate(row.trialEndsAt)}</td>
                  <td className="py-2 pr-4 text-slate-500">{formatDate(row.currentPeriodEnd)}</td>
                  <td className="py-2 pr-4 text-slate-500">{formatDate(row.lastPaymentAt)}</td>
                  <td className="py-2 pr-4 text-xs text-slate-400">{row.stripeSubscriptionId ?? "—"}</td>
                  <td className="py-2 pr-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <form action={suspendCustomerAction}>
                        <input type="hidden" name="companyId" value={row.id} />
                        <button type="submit" className="text-xs font-medium text-amber-600 hover:text-amber-700 dark:text-amber-400">
                          Suspend
                        </button>
                      </form>
                      <form action={reactivateCustomerAction}>
                        <input type="hidden" name="companyId" value={row.id} />
                        <button type="submit" className="text-xs font-medium text-emerald-600 hover:text-emerald-700 dark:text-emerald-400">
                          Reactivate
                        </button>
                      </form>
                      <form action={cancelCustomerAction}>
                        <input type="hidden" name="companyId" value={row.id} />
                        <button type="submit" className="text-xs font-medium text-red-600 hover:text-red-700 dark:text-red-400">
                          Cancel
                        </button>
                      </form>
                      <form action={extendTrialAction}>
                        <input type="hidden" name="companyId" value={row.id} />
                        <button type="submit" className="text-xs font-medium text-sky-600 hover:text-sky-700 dark:text-sky-400">
                          Extend +7d
                        </button>
                      </form>
                      <form action={endTrialAction}>
                        <input type="hidden" name="companyId" value={row.id} />
                        <button type="submit" className="text-xs font-medium text-amber-600 hover:text-amber-700 dark:text-amber-400">
                          End Trial
                        </button>
                      </form>
                      <form action={resetTrialAction}>
                        <input type="hidden" name="companyId" value={row.id} />
                        <button type="submit" className="text-xs font-medium text-slate-600 hover:text-slate-700 dark:text-slate-400">
                          Reset Trial
                        </button>
                      </form>
                      <form action={upgradeCustomerAction} className="flex items-center gap-1">
                        <input type="hidden" name="companyId" value={row.id} />
                        <select
                          name="newPlanCode"
                          defaultValue={row.planCode}
                          className="rounded border border-slate-300 bg-white px-1 py-0.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                        >
                          {PLAN_OPTIONS.map((code) => (
                            <option key={code} value={code}>
                              {code}
                            </option>
                          ))}
                        </select>
                        <button type="submit" className="text-xs font-medium text-sky-600 hover:text-sky-700 dark:text-sky-400">
                          Change plan
                        </button>
                      </form>
                      <form
                        action={deleteCustomerAction}
                        onSubmit={(event) => {
                          if (!window.confirm(`Delete "${row.name}"? This action cannot be undone.`)) {
                            event.preventDefault();
                          }
                        }}
                      >
                        <input type="hidden" name="companyId" value={row.id} />
                        <button
                          type="submit"
                          disabled={!row.canDelete}
                          title={row.canDelete ? undefined : "This account has an active subscription and cannot be deleted."}
                          className="text-xs font-medium text-red-700 hover:text-red-800 disabled:cursor-not-allowed disabled:text-slate-400 disabled:hover:text-slate-400 dark:text-red-400 dark:disabled:text-slate-600"
                        >
                          Delete
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
