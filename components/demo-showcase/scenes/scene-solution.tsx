"use client";

import { motion } from "framer-motion";
import { Activity, Bell, Brain, Inbox, Target, Users } from "lucide-react";
import type { LanguageDictionary } from "../../../utils/languages";

interface SceneSolutionProps {
  t: LanguageDictionary["watchDemo"]["scenes"]["solution"];
}

const ITEMS = [
  { key: "leadCapture", icon: Inbox },
  { key: "aiAnalysis", icon: Brain },
  { key: "leadScoring", icon: Target },
  { key: "notifications", icon: Bell },
  { key: "teamCollaboration", icon: Users },
  { key: "activityTracking", icon: Activity },
] as const;

export function SceneSolution({ t }: SceneSolutionProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
      {ITEMS.map(({ key, icon: Icon }, index) => (
        <motion.div
          key={key}
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, delay: index * 0.09, ease: "easeOut" }}
          className="flex flex-col items-center gap-2 rounded-2xl border border-emerald-500/20 bg-slate-900/60 p-4"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500/20 to-teal-400/20 text-emerald-300">
            <Icon className="h-5 w-5" />
          </div>
          <span className="text-center text-xs font-medium text-slate-200 sm:text-sm">{t.features[key]}</span>
        </motion.div>
      ))}
    </div>
  );
}
