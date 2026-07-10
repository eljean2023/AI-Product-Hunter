"use client";

import { useActionState, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Sparkles } from "lucide-react";
import { sendBulkEmailAction, generateEmailDraftAction } from "../actions";
import { INITIAL_SEND_BULK_EMAIL_STATE } from "../email-sender-state";
import { parseRecipients, EMAIL_SENDER_LANGUAGES, type EmailSenderLanguage } from "../../../../../lib/marketing/email-sender.schemas";
import type { EmailUsageToday } from "../../../../../lib/marketing/send-bulk-email";
import { useToast } from "../../../../../components/toast/toast-provider";

const LANGUAGE_LABELS: Record<EmailSenderLanguage, string> = { en: "English", es: "Spanish" };

export function EmailSenderForm({ usage }: { usage: EmailUsageToday }) {
  const [subject, setSubject] = useState("");
  const [language, setLanguage] = useState<EmailSenderLanguage>("en");
  const [recipientsRaw, setRecipientsRaw] = useState("");
  const [message, setMessage] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [state, formAction, isPending] = useActionState(sendBulkEmailAction, INITIAL_SEND_BULK_EMAIL_STATE);
  const { toast } = useToast();

  const { valid, invalid } = useMemo(() => parseRecipients(recipientsRaw), [recipientsRaw]);
  const atDailyLimit = usage.limit !== null && usage.remaining === 0;

  useEffect(() => {
    if (state.status === "success") {
      const failed = state.failed ?? 0;
      if (failed > 0) {
        toast({
          title: "Some emails could not be sent.",
          description: "Check the email history.",
          variant: "info",
        });
      } else {
        toast({ title: "Emails sent successfully.", description: `${state.sent ?? 0} email(s) delivered.`, variant: "success" });
      }
      setRecipientsRaw("");
      setMessage("");
    } else if (state.status === "error") {
      toast({ title: "Emails could not be sent.", description: state.errorMessage, variant: "error" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  async function handleGenerateWithAI() {
    setAiLoading(true);
    try {
      const result = await generateEmailDraftAction(subject, language);
      if (result.ok) {
        setMessage(result.message);
      } else {
        toast({ title: "AI generation unavailable", description: result.message, variant: "info" });
      }
    } finally {
      setAiLoading(false);
    }
  }

  function guardSubmit(event: FormEvent<HTMLFormElement>): void {
    if (valid.length === 0) {
      event.preventDefault();
      toast({ title: "Add at least one valid recipient email.", variant: "error" });
      return;
    }
    if (!window.confirm(`You are about to send ${valid.length} emails.\nContinue?`)) {
      event.preventDefault();
    }
  }

  return (
    <form action={formAction} onSubmit={guardSubmit} className="space-y-4">
      <Field label="Subject">
        <input
          name="subject"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Did you know AI can increase your sales?"
          className={inputClass}
        />
      </Field>

      <Field label="Language">
        <select name="language" value={language} onChange={(e) => setLanguage(e.target.value as EmailSenderLanguage)} className={inputClass}>
          {EMAIL_SENDER_LANGUAGES.map((code) => (
            <option key={code} value={code}>
              {LANGUAGE_LABELS[code]}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Recipients">
        <textarea
          name="recipients"
          rows={5}
          value={recipientsRaw}
          onChange={(e) => setRecipientsRaw(e.target.value)}
          placeholder={"info@company1.com\ncontact@company2.com\nsales@company3.com"}
          className={inputClass}
        />
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
          One email per line, or comma separated. Valid emails: {valid.length} · Invalid emails: {invalid.length}
        </p>
      </Field>

      <Field
        label="Email Message"
        action={
          <button
            type="button"
            onClick={handleGenerateWithAI}
            disabled={aiLoading}
            className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {aiLoading ? "Generating…" : "Generate with AI"}
          </button>
        }
      >
        <textarea
          name="message"
          required
          rows={6}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Write your message here…"
          className={inputClass}
        />
      </Field>

      {atDailyLimit && (
        <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-700 dark:text-amber-400">
          Daily email limit reached. Upgrade your plan to send more emails.
        </p>
      )}
      {usage.limit !== null && !atDailyLimit && (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {usage.count} / {usage.limit} emails sent today.
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isPending || atDailyLimit}
          className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? "Sending…" : "Send Emails"}
        </button>
      </div>
    </form>
  );
}

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder-slate-500";

function Field({ label, action, children }: { label: string; action?: ReactNode; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{label}</span>
        {action}
      </span>
      {children}
    </label>
  );
}
