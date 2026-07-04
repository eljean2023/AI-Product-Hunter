"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  Brain,
  Building2,
  Inbox,
  LayoutDashboard,
  ListChecks,
  Plug,
  ScrollText,
  Settings,
  Target,
  UserCog,
} from "lucide-react";
import type { LanguageDictionary } from "../../../utils/languages";

interface SceneFeaturesProps {
  t: LanguageDictionary["watchDemo"]["scenes"]["features"];
  playing: boolean;
}

const ORDER = [
  { key: "dashboard", icon: LayoutDashboard },
  { key: "companies", icon: Building2 },
  { key: "teamMembers", icon: UserCog },
  { key: "leads", icon: Inbox },
  { key: "leadScoring", icon: Target },
  { key: "intentAnalysis", icon: Brain },
  { key: "recommendedActions", icon: ListChecks },
  { key: "notifications", icon: Bell },
  { key: "activityLogs", icon: ScrollText },
  { key: "apiIntegrations", icon: Plug },
  { key: "settings", icon: Settings },
] as const;

const STEP_MS = 2200;

export function SceneFeatures({ t, playing }: SceneFeaturesProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setIndex((previous) => (previous + 1) % ORDER.length);
    }, STEP_MS);
    return () => window.clearInterval(timer);
  }, [playing]);

  const current = ORDER[index];
  const Icon = current.icon;
  const item = t.items[current.key];

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {ORDER.map((entry, i) => (
          <button
            key={entry.key}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={t.items[entry.key].title}
            className={`h-1.5 w-4 rounded-full transition-colors duration-300 ${
              i === index ? "bg-emerald-400" : "bg-slate-700"
            }`}
          />
        ))}
      </div>

      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-emerald-500/20 bg-slate-900/60 shadow-2xl">
        <div className="flex items-center gap-2 border-b border-emerald-500/10 bg-slate-950/60 px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-yellow-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
          <span className="ml-2 truncate rounded-md bg-slate-900/70 px-2.5 py-0.5 text-[11px] text-slate-400">
            app.aisalesassistant.com/dashboard
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={current.key}
            initial={{ opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="p-4 text-left sm:p-5"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500/20 to-teal-400/20 text-emerald-300">
                <Icon className="h-4 w-4" />
              </div>
              <h3 className="text-base font-semibold text-white sm:text-lg">{item.title}</h3>
            </div>
            <p className="mt-2 line-clamp-2 text-sm text-slate-300">{item.blurb}</p>

            <div className="mt-3 space-y-1.5">
              {[0.85, 0.6].map((width, i) => (
                <motion.div
                  key={i}
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: `${width * 100}%`, opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.15 + i * 0.1, ease: "easeOut" }}
                  className="h-2 rounded-full bg-gradient-to-r from-emerald-500/60 to-teal-400/40"
                />
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
