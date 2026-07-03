import { ShieldCheck, FileCheck2, Zap, Sparkles } from "lucide-react";
import type { LanguageDictionary } from "../../../utils/languages";

export function TrustBadges({ dict }: { dict: LanguageDictionary }) {
  const badges = [
    { label: dict.marketing.trustBadges.security, icon: ShieldCheck },
    { label: dict.marketing.trustBadges.gdpr, icon: FileCheck2 },
    { label: dict.marketing.trustBadges.fastResponse, icon: Zap },
    { label: dict.marketing.trustBadges.aiPowered, icon: Sparkles },
  ];

  return (
    <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
      {badges.map((badge) => (
        <span
          key={badge.label}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400"
        >
          <badge.icon className="h-3.5 w-3.5 text-emerald-500" />
          {badge.label}
        </span>
      ))}
    </div>
  );
}
