"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Rocket, Sparkles, TrendingUp } from "lucide-react";
import type { ReactNode } from "react";

interface DemoSceneProps {
  sceneKey: number | string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children?: ReactNode;
}

export function DemoScene({ sceneKey, eyebrow, title, subtitle, children }: DemoSceneProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      key={sceneKey}
      initial={{ opacity: 0, y: reduceMotion ? 0 : 24, scale: reduceMotion ? 1 : 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: reduceMotion ? 0 : -24, scale: reduceMotion ? 1 : 1.02 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="relative flex h-full w-full flex-col items-center overflow-x-hidden overflow-y-auto px-6 pb-40 pt-10 text-center sm:px-10 sm:pb-44 sm:pt-12"
    >
      {!reduceMotion && (
        <>
          <motion.div
            aria-hidden
            className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl"
            animate={{ y: [0, 20, 0], x: [0, 15, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            aria-hidden
            className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-teal-400/20 blur-3xl"
            animate={{ y: [0, -20, 0], x: [0, -15, 0] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            aria-hidden
            className="pointer-events-none absolute right-8 top-10 hidden text-emerald-400/25 sm:block"
            animate={{ y: [0, -14, 0], rotate: [0, 6, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          >
            <Sparkles className="h-8 w-8" />
          </motion.div>
          <motion.div
            aria-hidden
            className="pointer-events-none absolute left-10 top-24 hidden text-teal-400/20 sm:block"
            animate={{ y: [0, 16, 0], rotate: [0, -8, 0] }}
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          >
            <TrendingUp className="h-7 w-7" />
          </motion.div>
          <motion.div
            aria-hidden
            className="pointer-events-none absolute bottom-16 right-16 hidden text-emerald-300/20 sm:block"
            animate={{ y: [0, -10, 0], x: [0, 8, 0] }}
            transition={{ duration: 11, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          >
            <Rocket className="h-7 w-7" />
          </motion.div>
        </>
      )}

      <div className="relative z-10 m-auto w-full max-w-3xl">
        {eyebrow && <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-emerald-400">{eyebrow}</p>}
        <h2 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">{title}</h2>
        {subtitle && <p className="mx-auto mt-4 max-w-xl text-base text-slate-300 sm:text-xl">{subtitle}</p>}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </motion.div>
  );
}
