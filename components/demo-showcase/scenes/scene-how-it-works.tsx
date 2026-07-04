"use client";

import { Fragment } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { LanguageDictionary } from "../../../utils/languages";

interface SceneHowItWorksProps {
  t: LanguageDictionary["watchDemo"]["scenes"]["howItWorks"];
}

const ORDER = [
  "leadCreated",
  "aiAnalysis",
  "leadScore",
  "recommendedAction",
  "teamNotification",
  "appointmentScheduled",
  "customerWon",
] as const;

export function SceneHowItWorks({ t }: SceneHowItWorksProps) {
  return (
    <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-center gap-x-1.5 gap-y-5">
      {ORDER.map((key, index) => (
        <Fragment key={key}>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: index * 0.18, ease: "easeOut" }}
            className="flex w-20 flex-col items-center gap-1.5 sm:w-24"
          >
            <motion.div
              initial={{ scale: 0.6, boxShadow: "0 0 0 rgba(16,185,129,0)" }}
              animate={{ scale: 1, boxShadow: "0 0 14px rgba(16,185,129,0.55)" }}
              transition={{ duration: 0.35, delay: index * 0.18 }}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-400 text-xs font-bold text-slate-950"
            >
              {index + 1}
            </motion.div>
            <span className="text-center text-xs font-medium leading-tight text-slate-100 sm:text-sm">
              {t.steps[key]}
            </span>
          </motion.div>
          {index < ORDER.length - 1 && <ArrowRight className="hidden h-4 w-4 shrink-0 text-emerald-500/40 sm:block" />}
        </Fragment>
      ))}
    </div>
  );
}
