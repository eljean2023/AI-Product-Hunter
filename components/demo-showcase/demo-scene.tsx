"use client";

import { motion, useReducedMotion } from "framer-motion";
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
      initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: reduceMotion ? 0 : -24 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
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
