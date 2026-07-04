"use client";

import { motion } from "framer-motion";
import type { LanguageDictionary } from "../../../utils/languages";

interface DemoOutcomeComparisonProps {
  t: LanguageDictionary["watchDemo"]["scenes"]["benefits"];
}

const BARS = [
  { key: "without", percent: 20, textKey: "comparisonWithoutText" as const, gradient: "from-slate-600 to-slate-500" },
  { key: "with", percent: 95, textKey: "comparisonWithText" as const, gradient: "from-emerald-500 to-teal-400" },
];

export function DemoOutcomeComparison({ t }: DemoOutcomeComparisonProps) {
  return (
    <div className="mx-auto mt-6 w-full max-w-2xl text-left">
      <p className="mb-3 text-center text-xs font-semibold uppercase tracking-wider text-emerald-400">
        {t.comparisonTitle}
      </p>
      <div className="space-y-4">
        {BARS.map((bar, index) => (
          <div key={bar.key}>
            <p className="mb-1.5 text-xs font-medium text-slate-300 sm:text-sm">{t[bar.textKey]}</p>
            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${bar.percent}%` }}
                transition={{ duration: 0.8, delay: 0.2 + index * 0.15, ease: "easeOut" }}
                className={`h-full rounded-full bg-gradient-to-r ${bar.gradient}`}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
