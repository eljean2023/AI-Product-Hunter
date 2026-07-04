"use client";

import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import type { LanguageDictionary } from "../../../utils/languages";
import { DemoOutcomeComparison } from "./demo-outcome-comparison";

interface SceneBenefitsProps {
  t: LanguageDictionary["watchDemo"]["scenes"]["benefits"];
}

export function SceneBenefits({ t }: SceneBenefitsProps) {
  return (
    <div className="flex flex-col items-center">
      <ul className="mx-auto grid max-w-2xl grid-cols-1 gap-2 text-left sm:grid-cols-2">
        {t.items.map((item, index) => (
          <motion.li
            key={item}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, delay: index * 0.12, ease: "easeOut" }}
            className="flex items-center gap-2.5 rounded-xl border border-emerald-500/15 bg-slate-900/50 px-4 py-2"
          >
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3, delay: index * 0.12 + 0.1, type: "spring", stiffness: 260, damping: 18 }}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            </motion.span>
            <span className="text-sm font-medium text-slate-100">{item}</span>
          </motion.li>
        ))}
      </ul>

      <DemoOutcomeComparison t={t} />
    </div>
  );
}
