"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

interface DemoSubtitleProps {
  text: string;
  sceneKey: number | string;
}

export function DemoSubtitle({ text, sceneKey }: DemoSubtitleProps) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-24 z-[105] flex justify-center px-4 sm:bottom-28">
      <AnimatePresence mode="wait">
        <motion.div
          key={sceneKey}
          initial={{ opacity: 0, y: reduceMotion ? 0 : 10, scale: reduceMotion ? 1 : 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: reduceMotion ? 0 : -6, scale: reduceMotion ? 1 : 0.98 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="pointer-events-none max-w-2xl rounded-2xl border border-emerald-500/20 bg-slate-950/75 px-5 py-4 text-center shadow-2xl backdrop-blur-md"
        >
          <p className="break-words text-[20px] font-medium leading-snug text-white sm:text-[24px]">{text}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
