"use client";

import { useActionState, useState } from "react";
import { CheckCircle2, Hash, Loader2, Mail, MessageCircle, MessageSquareText, TriangleAlert, Webhook } from "lucide-react";
import { Card } from "../../../../components/ui/card";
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
  whatsappEnabled,
  whatsappApiToken,
  whatsappPhoneNumber,
  smsEnabled,
  smsPhoneNumber,
  sandboxMode = false,
  smsFeatureEnabled = true,
  whatsappFeatureEnabled = true,
  smsPlatformConfigured = true,
  whatsappPlatformConfigured = true,
  locked = false,
}: {
  dict: LanguageDictionary;
  adminEmail: string;
  slackEnabled: boolean;
  slackUrl: string;
  webhookEnabled: boolean;
  webhookUrl: string;
  whatsappEnabled: boolean;
  whatsappApiToken: string;
  whatsappPhoneNumber: string;
  smsEnabled: boolean;
  smsPhoneNumber: string;
  sandboxMode?: boolean;
  // Derived from the company's SubscriptionPlan (Professional-tier only). Defaults to true
  // so existing callers (e.g. the demo sandbox) are unaffected.
  smsFeatureEnabled?: boolean;
  whatsappFeatureEnabled?: boolean;
  // Platform-level gate: whether this deployment has real Twilio/WhatsApp credentials at
  // all, independent of the tenant's plan. Defaults to true so existing callers (e.g. the
  // demo sandbox) are unaffected.
  smsPlatformConfigured?: boolean;
  whatsappPlatformConfigured?: boolean;
  locked?: boolean;
}) {
  const whatsappAvailable = whatsappFeatureEnabled && whatsappPlatformConfigured;
  const smsAvailable = smsFeatureEnabled && smsPlatformConfigured;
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
      <Card className="flex items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/40">
          <Mail className="h-5 w-5 text-slate-500 dark:text-slate-400" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{dict.settingsPage.emailChannelTitle}</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.settingsPage.emailChannelDescription}</p>
          <p className="mt-2 text-xs text-slate-500">{adminEmail}</p>
        </div>
      </Card>

      <Card className="flex items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/40">
          <Hash className="h-5 w-5 text-slate-500 dark:text-slate-400" />
        </div>
        <div className="flex-1 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{dict.settingsPage.slackChannelTitle}</h2>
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
      </Card>

      <Card className="flex items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/40">
          <Webhook className="h-5 w-5 text-slate-500 dark:text-slate-400" />
        </div>
        <div className="flex-1 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{dict.settingsPage.webhookChannelTitle}</h2>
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
      </Card>

      <Card className="flex items-start gap-4 border-emerald-500/30 ring-1 ring-emerald-500/10 dark:border-emerald-500/20">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10">
          <MessageCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
        </div>
        <div className="flex-1 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{dict.settingsPage.whatsappChannelTitle}</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.settingsPage.whatsappChannelDescription}</p>
            </div>
            <label className="flex shrink-0 items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                name="whatsappEnabled"
                defaultChecked={whatsappEnabled}
                disabled={!whatsappAvailable}
                className="h-4 w-4 rounded border-slate-300 bg-white accent-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950"
              />
              {dict.settingsPage.enabledLabel}
            </label>
          </div>
          {!whatsappPlatformConfigured ? (
            <p className="text-xs font-medium text-amber-600 dark:text-amber-400">{dict.settingsPage.whatsappPlatformNotConfiguredMessage}</p>
          ) : (
            !whatsappFeatureEnabled && (
              <p className="text-xs font-medium text-amber-600 dark:text-amber-400">Upgrade to Professional to unlock WhatsApp notifications.</p>
            )
          )}
          <div>
            <label htmlFor="whatsappApiToken" className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {dict.settingsPage.whatsappTokenLabel}
            </label>
            <input
              id="whatsappApiToken"
              type="password"
              name="whatsappApiToken"
              autoComplete="off"
              defaultValue={whatsappApiToken}
              disabled={!whatsappAvailable}
              placeholder={dict.settingsPage.whatsappTokenPlaceholder}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors duration-200 focus:border-emerald-600/50 focus:ring-1 focus:ring-emerald-600/30 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder-slate-500"
            />
          </div>
          <div>
            <label htmlFor="whatsappPhoneNumber" className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {dict.settingsPage.whatsappPhoneLabel}
            </label>
            <input
              id="whatsappPhoneNumber"
              type="tel"
              name="whatsappPhoneNumber"
              defaultValue={whatsappPhoneNumber}
              disabled={!whatsappAvailable}
              placeholder={dict.settingsPage.whatsappPhonePlaceholder}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors duration-200 focus:border-emerald-600/50 focus:ring-1 focus:ring-emerald-600/30 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder-slate-500"
            />
          </div>
        </div>
      </Card>

      <Card className="flex items-start gap-4 border-emerald-500/30 ring-1 ring-emerald-500/10 dark:border-emerald-500/20">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10">
          <MessageSquareText className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
        </div>
        <div className="flex-1 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{dict.settingsPage.smsChannelTitle}</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.settingsPage.smsChannelDescription}</p>
            </div>
            <label className="flex shrink-0 items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                name="smsEnabled"
                defaultChecked={smsEnabled}
                disabled={!smsAvailable}
                className="h-4 w-4 rounded border-slate-300 bg-white accent-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950"
              />
              {dict.settingsPage.enabledLabel}
            </label>
          </div>
          {!smsPlatformConfigured ? (
            <p className="text-xs font-medium text-amber-600 dark:text-amber-400">{dict.settingsPage.smsPlatformNotConfiguredMessage}</p>
          ) : (
            !smsFeatureEnabled && (
              <p className="text-xs font-medium text-amber-600 dark:text-amber-400">Upgrade to Professional to unlock SMS notifications.</p>
            )
          )}
          <div>
            <label htmlFor="smsPhoneNumber" className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {dict.settingsPage.smsPhoneLabel}
            </label>
            <input
              id="smsPhoneNumber"
              type="tel"
              name="smsPhoneNumber"
              defaultValue={smsPhoneNumber}
              disabled={!smsAvailable}
              placeholder={dict.settingsPage.smsPhonePlaceholder}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder-slate-500"
            />
          </div>
        </div>
      </Card>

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
