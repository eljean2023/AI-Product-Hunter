"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, Check, CheckCircle2, ChevronDown, Copy, KeyRound } from "lucide-react";
import { Card } from "../../../../components/ui/card";
import { AccordionItem } from "../../../../components/ui/accordion";
import { CopyButton } from "../../../../components/ui/copy-button";
import { cn } from "../../../../lib/cn";
import { regenerateLeadChannelTokenAction } from "../lead-channel-actions";
import type { LanguageDictionary } from "../../../../utils/languages";
import { LockedFeatureModal } from "../../_components/locked-feature-modal";

const CODE_BLOCK_CLASS =
  "overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-200";

function LabeledCopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied!" : label}
    </button>
  );
}

export function LeadIngestionSettings({
  dict,
  baseUrl,
  apiPath,
  embedFormPath,
  webhookPath,
  locked = false,
}: {
  dict: LanguageDictionary;
  baseUrl: string | null;
  apiPath: string;
  embedFormPath: string;
  webhookPath: string;
  locked?: boolean;
}) {
  const copy = dict.leadIngestionSettings;
  const [lockedModalOpen, setLockedModalOpen] = useState(false);

  // baseUrl is set server-side from NEXT_PUBLIC_APP_URL / NEXTAUTH_URL. When neither is
  // configured, fall back to the browser's own origin instead of a hardcoded localhost URL
  // so production deployments never show localhost in copy-pasteable examples.
  const [origin, setOrigin] = useState(baseUrl ?? "");
  useEffect(() => {
    if (!baseUrl && typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, [baseUrl]);

  const apiEndpointUrl = `${origin}${apiPath}`;
  const embedFormUrl = `${origin}${embedFormPath}`;
  const webhookUrl = `${origin}${webhookPath}`;

  function guardSandbox(event: FormEvent<HTMLFormElement>): void {
    if (locked) {
      event.preventDefault();
      setLockedModalOpen(true);
    }
  }

  const onboardingSteps = [
    { title: copy.onboardingStep1Title, description: copy.onboardingStep1Description, href: "#api-keys" },
    { title: copy.onboardingStep2Title, description: copy.onboardingStep2Description, href: undefined },
    { title: copy.onboardingStep3Title, description: copy.onboardingStep3Description, href: undefined },
  ];

  const requestBodyExample = `{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "phone": "+15552349821",
  "nicho": "BienesRaices",
  "companyName": "Example Realty Group",
  "message": "Interested in a demo."
}`;

  const curlExample = `curl -X POST ${apiEndpointUrl} \\
  -H "Content-Type: application/json" \\
  -H "x-api-key: YOUR_API_KEY" \\
  -d '{
    "name": "Jane Doe",
    "email": "jane@example.com",
    "phone": "+15552349821",
    "nicho": "BienesRaices",
    "companyName": "Example Realty Group",
    "message": "Interested in a demo."
  }'`;

  const jsExample = `await fetch("${apiEndpointUrl}", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": "YOUR_API_KEY",
  },
  body: JSON.stringify({
    name: "Jane Doe",
    email: "jane@example.com",
    phone: "+15552349821",
    nicho: "BienesRaices",
    companyName: "Example Realty Group",
    message: "Interested in a demo.",
  }),
});`;

  const embedSnippet = `<form id="lead-form">
  <input name="name" placeholder="Full name" required />
  <input name="email" type="email" placeholder="Email" required />
  <input name="phone" placeholder="Phone" required />
  <textarea name="message" placeholder="Message"></textarea>
  <button type="submit">Send</button>
</form>
<script>
  document.getElementById("lead-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target;
    const data = Object.fromEntries(new FormData(form));
    await fetch("${embedFormUrl}", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    form.replaceWith("Thanks! We'll be in touch soon.");
  });
</script>`;

  const webhookPayloadExample = `{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "phone": "+15552349821",
  "company": "Example Realty Group",
  "industry": "Real Estate",
  "notes": "Submitted via Zapier"
}`;

  const successResponseExample = `HTTP/1.1 201 Created

{
  "lead": {
    "id": "cln7f0a1b0000abcxyz12345",
    "companyId": "your-company-id",
    "name": "Jane Doe",
    "email": "jane@example.com",
    "source": "API",
    "leadScore": 75,
    "status": "CALIFICADO",
    "assignedToId": null
  }
}`;

  return (
    <Card id="lead-ingestion" className="space-y-6">
      <LockedFeatureModal open={lockedModalOpen} onClose={() => setLockedModalOpen(false)} />
      <div className="flex items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/40">
          <KeyRound className="h-5 w-5 text-slate-500 dark:text-slate-400" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{copy.title}</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{copy.subtitle}</p>
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-500">{copy.onboardingTitle}</p>
        <div className="grid gap-3 sm:grid-cols-3">
          {onboardingSteps.map((step, index) => {
            const content = (
              <>
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  {index + 1}
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{step.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{step.description}</p>
                </div>
              </>
            );
            const className =
              "flex gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/40";
            return step.href ? (
              <a key={step.title} href={step.href} className={cn(className, "transition-colors hover:bg-slate-100 dark:hover:bg-slate-900")}>
                {content}
              </a>
            ) : (
              <div key={step.title} className={className}>
                {content}
              </div>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">{copy.apiSectionTitle}</p>
        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-950/60">
          <span className="shrink-0 rounded-md bg-emerald-500/10 px-2 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            POST
          </span>
          <code className="flex-1 truncate text-xs text-slate-800 dark:text-slate-200">{apiPath}</code>
          <CopyButton value={apiEndpointUrl} label={copy.copyEndpointLabel} />
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{copy.testApiTitle}</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{copy.testApiDescription}</p>
        </div>

        <div>
          <p className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-400">{copy.exampleRequestBodyLabel}</p>
          <pre className={CODE_BLOCK_CLASS}>{requestBodyExample}</pre>
        </div>

        <div className="flex flex-wrap gap-2">
          <LabeledCopyButton value={curlExample} label={copy.copyCurlButtonLabel} />
          <LabeledCopyButton value={requestBodyExample} label={copy.copyJsonButtonLabel} />
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div>
            <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">{copy.successExplanationTitle}</p>
            <p className="mt-1 text-xs text-emerald-700/90 dark:text-emerald-300/90">{copy.successExplanationBody}</p>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-500">{copy.pipelineTitle}</p>
        <div className="flex flex-col items-center gap-2 sm:flex-row sm:justify-between">
          {copy.pipelineSteps.map((step, index) => (
            <div key={step} className="flex flex-col items-center gap-2 sm:flex-1 sm:flex-row">
              <div className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-center text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-300">
                {step}
              </div>
              {index < copy.pipelineSteps.length - 1 && (
                <>
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 sm:hidden" />
                  <ArrowRight className="hidden h-4 w-4 shrink-0 text-slate-400 sm:block" />
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <AccordionItem title={copy.apiSectionTitle}>
          <p className="text-sm text-slate-600 dark:text-slate-400">{copy.apiSectionDescription}</p>

          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">{copy.headerLabel}</p>
          <p className="text-xs text-slate-500">{copy.headerDescription}</p>
          <p className="text-xs text-slate-500">{copy.requiredFieldsLabel}</p>

          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">{copy.jsLabel}</p>
          <div className="relative">
            <pre className={CODE_BLOCK_CLASS}>{jsExample}</pre>
            <CopyButton value={jsExample} className="absolute right-2 top-2" />
          </div>
          <p className="text-xs text-slate-500">{copy.noApiKeyNotice}</p>

          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">{copy.successResponseLabel}</p>
          <p className="text-xs text-slate-500">{copy.successResponseDescription}</p>
          <div className="relative">
            <pre className={CODE_BLOCK_CLASS}>{successResponseExample}</pre>
            <CopyButton value={successResponseExample} className="absolute right-2 top-2" />
          </div>

          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">{copy.afterSubmissionTitle}</p>
          <ol className="list-decimal space-y-1 pl-5 text-xs text-slate-600 dark:text-slate-400">
            {copy.afterSubmissionSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </AccordionItem>

        <AccordionItem title={copy.troubleshootingSectionTitle}>
          <dl className="space-y-3">
            <div>
              <dt className="text-xs font-medium text-slate-700 dark:text-slate-300">{copy.troubleshooting401Title}</dt>
              <dd className="mt-0.5 text-xs text-slate-500">{copy.troubleshooting401Description}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-700 dark:text-slate-300">{copy.troubleshooting403Title}</dt>
              <dd className="mt-0.5 text-xs text-slate-500">{copy.troubleshooting403Description}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-700 dark:text-slate-300">{copy.troubleshooting400Title}</dt>
              <dd className="mt-0.5 text-xs text-slate-500">{copy.troubleshooting400Description}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-700 dark:text-slate-300">{copy.troubleshooting500Title}</dt>
              <dd className="mt-0.5 text-xs text-slate-500">{copy.troubleshooting500Description}</dd>
            </div>
          </dl>
        </AccordionItem>

        <AccordionItem title={copy.embedFormSectionTitle}>
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-slate-600 dark:text-slate-400">{copy.embedFormSectionDescription}</p>
            <form action={regenerateLeadChannelTokenAction} onSubmit={guardSandbox}>
              <input type="hidden" name="type" value="EMBED_FORM" />
              <button
                type="submit"
                className="shrink-0 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
              >
                {copy.regenerateButton}
              </button>
            </form>
          </div>
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">{copy.embedSnippetLabel}</p>
          <div className="relative">
            <pre className={CODE_BLOCK_CLASS}>{embedSnippet}</pre>
            <CopyButton value={embedSnippet} className="absolute right-2 top-2" />
          </div>
        </AccordionItem>

        <AccordionItem title={copy.webhookSectionTitle}>
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-slate-600 dark:text-slate-400">{copy.webhookSectionDescription}</p>
            <form action={regenerateLeadChannelTokenAction} onSubmit={guardSandbox}>
              <input type="hidden" name="type" value="WEBHOOK" />
              <button
                type="submit"
                className="shrink-0 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
              >
                {copy.regenerateButton}
              </button>
            </form>
          </div>
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">{copy.webhookUrlLabel}</p>
          <div className="flex items-center gap-2">
            <code className="flex-1 truncate rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-200">
              {webhookUrl}
            </code>
            <CopyButton value={webhookUrl} />
          </div>
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">{copy.examplePayloadLabel}</p>
          <pre className={CODE_BLOCK_CLASS}>{webhookPayloadExample}</pre>
        </AccordionItem>
      </div>
    </Card>
  );
}
