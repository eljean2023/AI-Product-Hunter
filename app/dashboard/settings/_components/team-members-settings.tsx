"use client";

import Link from "next/link";
import { useActionState, useEffect, useState, type FormEvent } from "react";
import { Loader2, TriangleAlert, UsersRound } from "lucide-react";
import { Card } from "../../../../components/ui/card";
import { PasswordInput } from "../../../../components/ui/password-input";
import { CopyButton } from "../../../../components/ui/copy-button";
import { createTeamMemberAction, removeTeamMemberAction } from "../team-actions";
import { INITIAL_TEAM_MEMBER_SETTINGS_STATE } from "../team-member-settings-state";
import type { LanguageDictionary } from "../../../../utils/languages";
import { useToast } from "../../../../components/toast/toast-provider";
import { LockedFeatureModal } from "../../_components/locked-feature-modal";

export interface TeamMemberRow {
  id: string;
  email: string;
  role: "USER" | "ADMIN" | "SUPER_ADMIN" | "DEMO";
  status: "ACTIVE" | "REMOVED";
  userId: string | null;
  // Drives the "Pending Password Change" status label — true until the member sets their own
  // password on first login (see app/dashboard/change-password).
  mustChangePassword: boolean;
}

function statusLabelKey(member: Pick<TeamMemberRow, "status" | "mustChangePassword">) {
  if (member.status === "REMOVED") return "statusDeactivated";
  if (member.mustChangePassword) return "statusPendingPasswordChange";
  return "statusActive";
}

// Policy-compliant (matches lib/validation/auth.schemas.ts's passwordField) random password —
// a convenience prefill the admin can still edit before submitting.
function generateTempPassword(): string {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnpqrstuvwxyz";
  const digits = "23456789";
  const special = "!@#$%";
  const pick = (chars: string) => chars[Math.floor(Math.random() * chars.length)];
  const required = [pick(upper), pick(lower), pick(digits), pick(special)];
  const rest = Array.from({ length: 6 }, () => pick(upper + lower + digits));
  return [...required, ...rest].sort(() => Math.random() - 0.5).join("");
}

export function TeamMembersSettings({
  dict,
  members,
  ownerUserId = null,
  currentUserId = null,
  lastActiveByUserId,
  sandboxMode = false,
  locked = false,
  detailsBasePath = "/dashboard/team",
}: {
  dict: LanguageDictionary;
  members: TeamMemberRow[];
  // The company's founding user (earliest-created active User) — rendered as "Owner" instead
  // of its stored role, and never gets a Remove button (see removeTeamMemberAction's matching
  // server-side guard).
  ownerUserId?: string | null;
  // The signed-in admin's own row also never gets a Remove button — you can't remove yourself.
  currentUserId?: string | null;
  // Pre-formatted "last active" date strings keyed by userId. Omitted entirely (no column
  // rendered) by the Settings/demo-sandbox mirrors that don't have this data on hand.
  lastActiveByUserId?: Record<string, string>;
  sandboxMode?: boolean;
  locked?: boolean;
  // Overridden by the demo-sandbox mirror so member rows link into its own mock detail
  // page instead of the real dashboard route.
  detailsBasePath?: string;
}) {
  const [state, formAction, isPending] = useActionState(createTeamMemberAction, INITIAL_TEAM_MEMBER_SETTINGS_STATE);
  const [lockedModalOpen, setLockedModalOpen] = useState(false);
  const [password, setPassword] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    if (state.status === "success") setPassword("");
  }, [state]);

  function guardSandbox(event: FormEvent<HTMLFormElement>): boolean {
    if (locked) {
      event.preventDefault();
      setLockedModalOpen(true);
      return true;
    }
    if (!sandboxMode) return false;
    event.preventDefault();
    toast({ title: dict.demoSandbox.mutationToastTitle, description: dict.demoSandbox.mutationToastDescription });
    return true;
  }

  return (
    <Card className="space-y-4">
      <LockedFeatureModal open={lockedModalOpen} onClose={() => setLockedModalOpen(false)} />
      <div className="flex items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/40">
          <UsersRound className="h-5 w-5 text-slate-500 dark:text-slate-400" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{dict.teamSettings.title}</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.teamSettings.subtitle}</p>
        </div>
      </div>

      {state.status === "error" && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          <TriangleAlert className="h-4 w-4 shrink-0" />
          {state.errorMessage}
        </div>
      )}

      {state.status === "success" && state.tempPassword && state.memberEmail && (
        <div className="space-y-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200">
          <p className="font-medium">{dict.teamSettings.savePasswordTitle}</p>
          <p className="text-emerald-700 dark:text-emerald-300">
            {dict.teamSettings.savePasswordNotice.replace("{name}", state.memberEmail)}
          </p>
          <div className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-white px-3 py-2 dark:bg-slate-950/60">
            <code className="flex-1 text-sm text-slate-900 dark:text-slate-100">{state.tempPassword}</code>
            <CopyButton value={state.tempPassword} label={dict.teamSettings.copyPasswordButton} />
          </div>
        </div>
      )}

      <form
        key={state.status === "success" ? state.memberEmail : undefined}
        action={formAction}
        className="flex flex-col gap-3 sm:flex-row sm:items-end"
        onSubmit={guardSandbox}
      >
        <div className="flex-1">
          <label htmlFor="teamMemberName" className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
            {dict.teamSettings.nameLabel}
          </label>
          <input
            id="teamMemberName"
            type="text"
            name="name"
            required
            placeholder={dict.teamSettings.namePlaceholder}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder-slate-500"
          />
        </div>
        <div className="flex-1">
          <label htmlFor="teamMemberEmail" className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
            {dict.teamSettings.emailLabel}
          </label>
          <input
            id="teamMemberEmail"
            type="email"
            name="email"
            required
            placeholder={dict.teamSettings.emailPlaceholder}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder-slate-500"
          />
        </div>
        <div className="flex-1">
          <label htmlFor="teamMemberPassword" className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
            {dict.teamSettings.tempPasswordLabel}
          </label>
          <div className="flex items-center gap-1.5">
            <PasswordInput
              id="teamMemberPassword"
              name="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={dict.teamSettings.tempPasswordPlaceholder}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder-slate-500"
            />
            <button
              type="button"
              onClick={() => setPassword(generateTempPassword())}
              className="shrink-0 rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-600 transition-colors duration-200 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800/60"
            >
              {dict.teamSettings.generatePasswordButton}
            </button>
          </div>
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="flex items-center justify-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-emerald-700 transition-colors duration-200 hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:text-emerald-300"
        >
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {isPending ? dict.teamSettings.createButtonLoading : dict.teamSettings.createButton}
        </button>
      </form>

      {members.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-500">{dict.teamSettings.emptyState}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800 dark:text-slate-500">
                <th className="py-2 pr-4 font-medium">{dict.teamSettings.tableEmail}</th>
                <th className="py-2 pr-4 font-medium">{dict.teamSettings.tableRole}</th>
                <th className="py-2 pr-4 font-medium">{dict.teamSettings.tableStatus}</th>
                {lastActiveByUserId && <th className="py-2 pr-4 font-medium">{dict.teamSettings.lastActiveLabel}</th>}
                <th className="py-2 pr-0 font-medium">{dict.teamSettings.tableActions}</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => {
                const isOwner = member.userId !== null && member.userId === ownerUserId;
                const isSelf = member.userId !== null && member.userId === currentUserId;
                const roleLabel = isOwner
                  ? dict.teamSettings.roleOwner
                  : member.role === "ADMIN"
                    ? dict.teamSettings.roleAdmin
                    : dict.teamSettings.roleUser;
                const statusKey = statusLabelKey(member);
                const statusClassName =
                  statusKey === "statusDeactivated"
                    ? "rounded-full bg-slate-200 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                    : statusKey === "statusPendingPasswordChange"
                      ? "rounded-full bg-amber-500/10 px-2 py-0.5 text-xs text-amber-700 dark:text-amber-300"
                      : "rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-700 dark:text-emerald-300";
                return (
                  <tr key={member.id} className="border-b border-slate-100 last:border-0 dark:border-slate-900">
                    <td className="py-2 pr-4 text-slate-800 dark:text-slate-200">
                      <Link href={`${detailsBasePath}/${member.id}`} className="hover:underline">
                        {member.email}
                      </Link>
                    </td>
                    <td className="py-2 pr-4 text-slate-500">{roleLabel}</td>
                    <td className="py-2 pr-4">
                      <span className={statusClassName}>{dict.teamSettings[statusKey]}</span>
                    </td>
                    {lastActiveByUserId && (
                      <td className="py-2 pr-4 text-slate-500">
                        {(member.userId && lastActiveByUserId[member.userId]) ?? dict.teamSettings.lastActiveNever}
                      </td>
                    )}
                    <td className="py-2 pr-0">
                      {member.status !== "REMOVED" && !isOwner && !isSelf && (
                        <form action={removeTeamMemberAction} onSubmit={guardSandbox}>
                          <input type="hidden" name="memberId" value={member.id} />
                          <button
                            type="submit"
                            className="text-xs font-medium text-red-600 transition-colors duration-200 hover:text-red-700 dark:text-red-400"
                          >
                            {dict.teamSettings.removeButton}
                          </button>
                        </form>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
