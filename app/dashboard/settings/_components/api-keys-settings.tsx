"use client";

import { useActionState, useState, type FormEvent } from "react";
import { Copy, KeyRound, TriangleAlert } from "lucide-react";
import { Card } from "../../../../components/ui/card";
import { createApiKeyAction, revokeApiKeyAction } from "../actions";
import { INITIAL_API_KEY_SETTINGS_STATE } from "../api-key-settings-state";
import type { LanguageDictionary } from "../../../../utils/languages";
import { useToast } from "../../../../components/toast/toast-provider";
import { LockedFeatureModal } from "../../_components/locked-feature-modal";

export interface ApiKeyRow {
  id: string;
  name: string;
  keyPrefix: string;
  createdAtLabel: string;
  lastUsedLabel: string;
  isRevoked: boolean;
}

export function ApiKeysSettings({
  dict,
  keys,
  sandboxMode = false,
  locked = false,
}: {
  dict: LanguageDictionary;
  keys: ApiKeyRow[];
  sandboxMode?: boolean;
  locked?: boolean;
}) {
  const [state, formAction, isPending] = useActionState(createApiKeyAction, INITIAL_API_KEY_SETTINGS_STATE);
  const [copied, setCopied] = useState(false);
  const [lockedModalOpen, setLockedModalOpen] = useState(false);
  const { toast } = useToast();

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

  async function handleCopy(value: string) {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Card id="api-keys" className="space-y-4">
      <LockedFeatureModal open={lockedModalOpen} onClose={() => setLockedModalOpen(false)} />
      <div className="flex items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/40">
          <KeyRound className="h-5 w-5 text-slate-500 dark:text-slate-400" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{dict.apiKeysSettings.title}</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.apiKeysSettings.subtitle}</p>
        </div>
      </div>

      {state.status === "success" && state.newKey && (
        <div className="space-y-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
          <p className="font-medium">{dict.apiKeysSettings.newKeyRevealTitle}</p>
          <p className="text-xs">{dict.apiKeysSettings.newKeyRevealDescription}</p>
          <div className="flex items-center gap-2">
            <code className="flex-1 truncate rounded-lg border border-emerald-500/30 bg-white px-3 py-2 text-xs text-slate-900 dark:bg-slate-950/60 dark:text-slate-100">
              {state.newKey.rawKey}
            </code>
            <button
              type="button"
              onClick={() => handleCopy(state.newKey!.rawKey)}
              className="flex shrink-0 items-center gap-1.5 rounded-lg border border-emerald-600/30 bg-emerald-600/10 px-3 py-2 text-xs font-medium text-emerald-700 transition-colors duration-200 hover:bg-emerald-600/20 dark:text-emerald-300"
            >
              <Copy className="h-3.5 w-3.5" />
              {copied ? dict.apiKeysSettings.copiedMessage : dict.apiKeysSettings.copyButton}
            </button>
          </div>
        </div>
      )}

      {state.status === "error" && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          <TriangleAlert className="h-4 w-4 shrink-0" />
          {state.errorMessage}
        </div>
      )}

      <form action={formAction} className="flex flex-col gap-3 sm:flex-row sm:items-end" onSubmit={guardSandbox}>
        <div className="flex-1">
          <label htmlFor="apiKeyName" className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
            {dict.apiKeysSettings.nameLabel}
          </label>
          <input
            id="apiKeyName"
            type="text"
            name="name"
            placeholder={dict.apiKeysSettings.namePlaceholder}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder-slate-500"
          />
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="flex items-center justify-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-emerald-700 transition-colors duration-200 hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:text-emerald-300"
        >
          {isPending ? dict.apiKeysSettings.generateButtonLoading : dict.apiKeysSettings.generateButton}
        </button>
      </form>

      {keys.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-500">{dict.apiKeysSettings.emptyState}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800 dark:text-slate-500">
                <th className="py-2 pr-4 font-medium">{dict.apiKeysSettings.tableName}</th>
                <th className="py-2 pr-4 font-medium">{dict.apiKeysSettings.tableKey}</th>
                <th className="py-2 pr-4 font-medium">{dict.apiKeysSettings.tableCreated}</th>
                <th className="py-2 pr-4 font-medium">{dict.apiKeysSettings.tableLastUsed}</th>
                <th className="py-2 pr-4 font-medium">{dict.apiKeysSettings.tableStatus}</th>
                <th className="py-2 pr-0 font-medium">{dict.apiKeysSettings.tableActions}</th>
              </tr>
            </thead>
            <tbody>
              {keys.map((key) => (
                <tr key={key.id} className="border-b border-slate-100 last:border-0 dark:border-slate-900">
                  <td className="py-2 pr-4 text-slate-800 dark:text-slate-200">{key.name}</td>
                  <td className="py-2 pr-4 font-mono text-xs text-slate-500">{key.keyPrefix}…</td>
                  <td className="py-2 pr-4 text-slate-500">{key.createdAtLabel}</td>
                  <td className="py-2 pr-4 text-slate-500">{key.lastUsedLabel}</td>
                  <td className="py-2 pr-4">
                    <span
                      className={
                        key.isRevoked
                          ? "rounded-full bg-slate-200 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                          : "rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-700 dark:text-emerald-300"
                      }
                    >
                      {key.isRevoked ? dict.apiKeysSettings.statusRevoked : dict.apiKeysSettings.statusActive}
                    </span>
                  </td>
                  <td className="py-2 pr-0">
                    {!key.isRevoked && (
                      <form action={revokeApiKeyAction} onSubmit={guardSandbox}>
                        <input type="hidden" name="keyId" value={key.id} />
                        <button
                          type="submit"
                          className="text-xs font-medium text-red-600 transition-colors duration-200 hover:text-red-700 dark:text-red-400"
                        >
                          {dict.apiKeysSettings.revokeButton}
                        </button>
                      </form>
                    )}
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
