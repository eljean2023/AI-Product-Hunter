"use client";

import { useActionState, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Eye, Save, Sparkles } from "lucide-react";
import { sendBulkEmailAction, generateEmailDraftAction } from "../actions";
import { INITIAL_SEND_BULK_EMAIL_STATE } from "../email-sender-state";
import { parseRecipients, EMAIL_SENDER_LANGUAGES, type EmailSenderLanguage } from "../../../../lib/marketing/email-sender.schemas";
import { DEFAULT_COMPOSER_TEMPLATE } from "../../../../lib/marketing/default-templates";
import type { EmailUsageToday } from "../../../../lib/marketing/send-bulk-email";
import type { TemplateWithAuthors } from "../../../../lib/marketing/templates";
import { useToast } from "../../../../components/toast/toast-provider";
import { Card } from "../../../../components/ui/card";
import { CopyButton } from "../../../../components/ui/copy-button";
import { TemplateLibrary } from "./template-library";
import { TemplateSelector } from "./template-selector";
import { SaveAsTemplateModal } from "./save-as-template-modal";
import { PreviewEmailModal } from "./preview-email-modal";
import { ConfirmReplaceModal } from "./confirm-replace-modal";

// Discriminates what a pending "replace current content?" confirmation would apply if the
// user clicks Replace — either a picked template or a freshly generated AI draft.
type PendingReplace = { kind: "template"; template: TemplateWithAuthors } | { kind: "ai"; message: string };

const LANGUAGE_LABELS: Record<EmailSenderLanguage, string> = { en: "English", es: "Spanish" };

export function EmailSenderForm({
  usage,
  templates,
}: {
  usage: EmailUsageToday;
  templates: TemplateWithAuthors[];
}) {
  const [subject, setSubject] = useState(DEFAULT_COMPOSER_TEMPLATE.subject);
  const [language, setLanguage] = useState<EmailSenderLanguage>("en");
  const [recipientsRaw, setRecipientsRaw] = useState("");
  const [message, setMessage] = useState(DEFAULT_COMPOSER_TEMPLATE.message);
  const [templateId, setTemplateId] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [pendingReplace, setPendingReplace] = useState<PendingReplace | null>(null);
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
      setSubject(DEFAULT_COMPOSER_TEMPLATE.subject);
      setMessage(DEFAULT_COMPOSER_TEMPLATE.message);
      setTemplateId(null);
    } else if (state.status === "error") {
      toast({ title: "Emails could not be sent.", description: state.errorMessage, variant: "error" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  function hasExistingContent(): boolean {
    return subject.trim().length > 0 || message.trim().length > 0;
  }

  function applyTemplateNow(template: TemplateWithAuthors) {
    setSubject(template.subject);
    setMessage(template.message);
    setLanguage(template.language as EmailSenderLanguage);
    setTemplateId(template.id);
  }

  function applyTemplate(template: TemplateWithAuthors) {
    if (hasExistingContent()) {
      setPendingReplace({ kind: "template", template });
    } else {
      applyTemplateNow(template);
    }
  }

  async function handleGenerateWithAI() {
    setAiLoading(true);
    try {
      const result = await generateEmailDraftAction(subject, language);
      if (result.ok) {
        if (message.trim().length > 0) {
          setPendingReplace({ kind: "ai", message: result.message });
        } else {
          setMessage(result.message);
        }
      } else {
        toast({ title: "AI generation unavailable", description: result.message, variant: "info" });
      }
    } finally {
      setAiLoading(false);
    }
  }

  function confirmReplace() {
    if (!pendingReplace) return;
    if (pendingReplace.kind === "template") {
      applyTemplateNow(pendingReplace.template);
    } else {
      setMessage(pendingReplace.message);
    }
    setPendingReplace(null);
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
    <div className="space-y-8">
      <TemplateLibrary templates={templates} onUse={applyTemplate} />

      <SaveAsTemplateModal
        open={saveModalOpen}
        onClose={() => setSaveModalOpen(false)}
        subject={subject}
        message={message}
        language={language}
      />
      <PreviewEmailModal open={previewOpen} onClose={() => setPreviewOpen(false)} subject={subject} message={message} />
      <ConfirmReplaceModal open={pendingReplace !== null} onKeep={() => setPendingReplace(null)} onReplace={confirmReplace} />

      <form action={formAction} onSubmit={guardSubmit} className="space-y-6">
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Campaign</h2>
          <Card className="space-y-4">
            <input type="hidden" name="templateId" value={templateId ?? ""} />

            <Field label="Templates">
              <TemplateSelector templates={templates} onSelect={applyTemplate} />
            </Field>

            <Field label="Subject" action={subject ? <CopyButton value={subject} label="Copy subject" /> : undefined}>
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

            <Field
              label="Email Message"
              action={
                <div className="flex items-center gap-1.5">
                  {message && <CopyButton value={message} label="Copy message" />}
                  <button
                    type="button"
                    onClick={handleGenerateWithAI}
                    disabled={aiLoading}
                    className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {aiLoading ? "Generating…" : "Generate with AI"}
                  </button>
                </div>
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

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
              >
                <Eye className="h-3.5 w-3.5" />
                Preview Email
              </button>
              <button
                type="button"
                onClick={() => setSaveModalOpen(true)}
                className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
              >
                <Save className="h-3.5 w-3.5" />
                Save as Template
              </button>
            </div>
          </Card>
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Recipients</h2>
          <Card className="space-y-4">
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
          </Card>
        </section>
      </form>
    </div>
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
