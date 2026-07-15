import Link from "next/link";
import type { LanguageDictionary } from "../../../../utils/languages";

// Admin-only "Hot Leads" priority shortcut for the Leads page header - only rendered by the
// caller when count > 0 (see app/dashboard/leads/page.tsx), so it never appears as an empty/zero
// badge. Purely score-based: once a lead's score drops back below HOT_LEAD_SCORE_THRESHOLD (or is
// deleted/reassigned), the count this reads on the next render already excludes it - nothing here
// needs to "dismiss" or track state itself.
export function HotLeadsIndicator({ count, dict }: { count: number; dict: LanguageDictionary }) {
  const message = dict.leads.hotLeadsFilter.attentionMessage.replace("{count}", String(count));

  return (
    <Link
      href="/dashboard/leads?priority=hot"
      title={message}
      aria-label={message}
      className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-700 transition-colors duration-200 hover:bg-emerald-500/20 dark:text-emerald-300"
    >
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500">
        <span className="text-xs font-bold leading-none text-red-600">{count}</span>
      </span>
      {dict.leads.hotLeadsFilter.label}
    </Link>
  );
}
