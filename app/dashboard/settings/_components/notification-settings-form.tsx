"use client";

import { useActionState, useState } from "react";
import { CheckCircle2, Hash, Loader2, Mail, TriangleAlert, Webhook } from "lucide-react";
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
      <div className="divide-y divide-slate-200 dark:divide-slate-800">
        <div className="flex items-start gap-4 py-4 first:pt-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800/40">
            <Mail className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{dict.settingsPage.emailChannelTitle}</h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.settingsPage.emailChannelDescription}</p>
            <p className="mt-2 text-xs text-slate-500">{adminEmail}</p>
          </div>
        </div>

        <div className="flex items-start gap-4 py-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800/40">
            <Hash className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          </div>
          <div className="flex-1 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{dict.settingsPage.slackChannelTitle}</h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.settingsPage.slackChannelDescription}</p>
              </div>
              <label className="flex shrink-0 items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  name="slackEnabled"
                  defaultChecked={slackEnabled}
                  className="h-4 w-4 rounded border-slate-300 bg-white accent-emerald-600 dark:border-slate-700 dark:bg-slate-950"
                />
                {dict.settingsPage.enabledLabel}
              </label>
            </div>
            <input
              type="url"
              name="slackUrl"
              defaultValue={slackUrl}
              placeholder={dict.settingsPage.webhookUrlPlaceholder}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder-slate-500"
            />
          </div>
        </div>

        <div className="flex items-start gap-4 py-4 last:pb-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800/40">
            <Webhook className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          </div>
          <div className="flex-1 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{dict.settingsPage.webhookChannelTitle}</h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.settingsPage.webhookChannelDescription}</p>
              </div>
              <label className="flex shrink-0 items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  name="webhookEnabled"
                  defaultChecked={webhookEnabled}
                  className="h-4 w-4 rounded border-slate-300 bg-white accent-emerald-600 dark:border-slate-700 dark:bg-slate-950"
                />
                {dict.settingsPage.enabledLabel}
              </label>
            </div>
            <input
              type="url"
              name="webhookUrl"
              defaultValue={webhookUrl}
              placeholder={dict.settingsPage.webhookUrlPlaceholder}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder-slate-500"
            />
          </div>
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
