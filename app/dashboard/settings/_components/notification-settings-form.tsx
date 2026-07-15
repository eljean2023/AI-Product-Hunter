"use client";

import { useActionState, useState } from "react";
import { CheckCircle2, Loader2, Mail, TriangleAlert } from "lucide-react";
import { updateNotificationSettingsAction } from "../actions";
import { INITIAL_NOTIFICATION_SETTINGS_STATE } from "../notification-settings-state";
import type { LanguageDictionary } from "../../../../utils/languages";
import { useToast } from "../../../../components/toast/toast-provider";
import { LockedFeatureModal } from "../../_components/locked-feature-modal";

export function NotificationSettingsForm({
  dict,
  adminEmail,
  slackEnabled,
  slackUrl,
  webhookEnabled,
  webhookUrl,
  sandboxMode = false,
  locked = false,
}: {
  dict: LanguageDictionary;
  adminEmail: string;
  slackEnabled: boolean;
  slackUrl: string;
  webhookEnabled: boolean;
  webhookUrl: string;
  sandboxMode?: boolean;
  locked?: boolean;
}) {
  const [state, formAction, isPending] = useActionState(
    updateNotificationSettingsAction,
    INITIAL_NOTIFICATION_SETTINGS_STATE,
  );
  const [lockedModalOpen, setLockedModalOpen] = useState(false);
  const { toast } = useToast();

  return (
    <form
      action={formAction}
      className="space-y-4"
      onSubmit={(event) => {
        if (locked) {
          event.preventDefault();
          setLockedModalOpen(true);
          return;
        }
        if (!sandboxMode) return;
        event.preventDefault();
        toast({ title: dict.demoSandbox.mutationToastTitle, description: dict.demoSandbox.mutationToastDescription });
      }}
    >
      <LockedFeatureModal open={lockedModalOpen} onClose={() => setLockedModalOpen(false)} />

      {/* Slack and Webhook are not yet exposed in the V1 UI, but their config must round-trip
          unchanged whenever this form is submitted so an admin saving Email settings doesn't
          silently disable a channel they set up outside this UI. */}
      <input type="hidden" name="slackEnabled" value={slackEnabled ? "on" : ""} />
      <input type="hidden" name="slackUrl" value={slackUrl} />
      <input type="hidden" name="webhookEnabled" value={webhookEnabled ? "on" : ""} />
      <input type="hidden" name="webhookUrl" value={webhookUrl} />

      <div className="flex items-start gap-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800/40">
          <Mail className="h-4 w-4 text-slate-500 dark:text-slate-400" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{dict.settingsPage.emailChannelTitle}</h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.settingsPage.emailChannelDescription}</p>
          <p className="mt-2 text-xs text-slate-500">{adminEmail}</p>
        </div>
      </div>

      {state.status === "error" && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          <TriangleAlert className="h-4 w-4 shrink-0" />
          {state.errorMessage}
        </div>
      )}
      {state.status === "success" && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {dict.settingsPage.savedMessage}
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-emerald-700 transition-colors duration-200 hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:text-emerald-300"
      >
        {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
        {isPending ? dict.settingsPage.saveButtonLoading : dict.settingsPage.saveButton}
      </button>
    </form>
  );
}
