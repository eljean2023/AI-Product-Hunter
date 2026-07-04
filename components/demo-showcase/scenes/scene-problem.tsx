"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Globe, Mail, MessageCircle, ThumbsUp, Users } from "lucide-react";
import type { LanguageDictionary } from "../../../utils/languages";

interface SceneProblemProps {
  t: LanguageDictionary["watchDemo"]["scenes"]["problem"];
}

const SOURCES = [
  { key: "website", icon: Globe, missed: false },
  { key: "facebook", icon: ThumbsUp, missed: true },
  { key: "email", icon: Mail, missed: false },
  { key: "whatsapp", icon: MessageCircle, missed: true },
  { key: "referrals", icon: Users, missed: false },
] as const;

export function SceneProblem({ t }: SceneProblemProps) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
      {SOURCES.map(({ key, icon: Icon, missed }, index) => (
        <motion.div
          key={key}
          initial={{ opacity: 0, y: -30 }}
          animate={{
            opacity: missed && !reduceMotion ? [1, 1, 0.35] : 1,
            y: 0,
            filter: missed && !reduceMotion ? ["grayscale(0)", "grayscale(0)", "grayscale(1)"] : "grayscale(0)",
          }}
          transition={{
            opacity: missed
              ? { duration: 3, times: [0, 0.55, 1], delay: index * 0.12 }
              : { duration: 0.5, delay: index * 0.12 },
            y: { duration: 0.5, delay: index * 0.12 },
            filter: { duration: 3, times: [0, 0.55, 1], delay: index * 0.12 },
          }}
          className="relative flex flex-col items-center gap-2 rounded-2xl border border-emerald-500/20 bg-slate-900/60 px-5 py-4"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500/20 to-teal-400/20 text-emerald-300">
            <Icon className="h-5 w-5" />
          </div>
          <span className="text-xs font-medium text-slate-200 sm:text-sm">{t.sources[key]}</span>
          {missed && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: reduceMotion ? 1 : [0, 0, 1] }}
              transition={{ duration: 3, times: [0, 0.55, 1], delay: index * 0.12 }}
              className="absolute -right-2 -top-2 rounded-full bg-red-500/90 px-2 py-0.5 text-[10px] font-semibold text-white shadow"
            >
              {t.missedLabel}
            </motion.span>
          )}
        </motion.div>
      ))}
    </div>
  );
}
