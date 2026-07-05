"use client";

import { useEffect, useState, type FormEvent } from "react";
import { KeyRound } from "lucide-react";
import { Card } from "../../../../components/ui/card";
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

      <section className="space-y-2">
        <h3 className="text-sm font-medium text-slate-800 dark:text-slate-200">{copy.apiSectionTitle}</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">{copy.apiSectionDescription}</p>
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
      </section>

      <section className="space-y-2 border-t border-slate-200 pt-4 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium text-slate-800 dark:text-slate-200">{copy.embedFormSectionTitle}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">{copy.embedFormSectionDescription}</p>
          </div>
          <form action={regenerateLeadChannelTokenAction} onSubmit={guardSandbox}>
            <input type="hidden" name="type" value="EMBED_FORM" />
            <button
              type="submit"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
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
      </section>

      <section className="space-y-2 border-t border-slate-200 pt-4 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium text-slate-800 dark:text-slate-200">{copy.webhookSectionTitle}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">{copy.webhookSectionDescription}</p>
          </div>
          <form action={regenerateLeadChannelTokenAction} onSubmit={guardSandbox}>
            <input type="hidden" name="type" value="WEBHOOK" />
            <button
              type="submit"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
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
      </section>
    </Card>
  );
}
