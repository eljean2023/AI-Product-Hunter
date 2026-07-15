"use client";

import { useEffect, useState, type FormEvent } from "react";
import { KeyRound } from "lucide-react";
import { Card } from "../../../../components/ui/card";
import { AccordionItem } from "../../../../components/ui/accordion";
import { CopyButton } from "../../../../components/ui/copy-button";
import { regenerateLeadChannelTokenAction } from "../lead-channel-actions";
import type { LanguageDictionary } from "../../../../utils/languages";
import { LockedFeatureModal } from "../../_components/locked-feature-modal";

const CODE_BLOCK_CLASS =
  "overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-200";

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
        <AccordionItem title={copy.apiSectionTitle} defaultOpen>
          <p className="text-sm text-slate-600 dark:text-slate-400">{copy.apiSectionDescription}</p>

          <div className="flex items-center gap-2">
            <code className="flex-1 truncate rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-200">
              {copy.endpointLabel}
            </code>
            <CopyButton value={apiEndpointUrl} />
          </div>

          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">{copy.headerLabel}</p>
          <p className="text-xs text-slate-500">{copy.headerDescription}</p>
          <p className="text-xs text-slate-500">{copy.requiredFieldsLabel}</p>

          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">{copy.curlLabel}</p>
          <div className="relative">
            <pre className={CODE_BLOCK_CLASS}>{curlExample}</pre>
            <CopyButton value={curlExample} className="absolute right-2 top-2" />
          </div>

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

        <AccordionItem title={copy.testApiTitle}>
          <p className="text-sm text-slate-600 dark:text-slate-400">{copy.testApiDescription}</p>
          <div className="relative">
            <pre className={CODE_BLOCK_CLASS}>{curlExample}</pre>
            <CopyButton value={curlExample} className="absolute right-2 top-2" />
          </div>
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
