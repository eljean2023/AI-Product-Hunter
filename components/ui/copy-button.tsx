"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "../../lib/cn";
import { useToast } from "../toast/toast-provider";
import { Tooltip } from "./tooltip";

export function CopyButton({ value, label, className }: { value: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  const tooltipLabel = label ?? `Copy ${value}`;

  async function handleCopy() {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    toast({ title: "Copied to clipboard", variant: "success" });
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <Tooltip label={copied ? "Copied!" : tooltipLabel}>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={tooltipLabel}
        className={cn(
          "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200",
          className,
        )}
      >
        {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
      </button>
    </Tooltip>
  );
}
