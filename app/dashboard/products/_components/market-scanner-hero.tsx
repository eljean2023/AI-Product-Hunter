"use client";

import { useState, type FormEvent } from "react";
import { Radar } from "lucide-react";
import { Card } from "../../../../components/ui/card";
import type { LanguageDictionary } from "../../../../utils/languages";
import { LockedFeatureModal } from "../../_components/locked-feature-modal";
import { AnalyzeProductModal } from "./analyze-product-modal";

/**
 * Primary entry point for the Products page: a single idea in, a scored opportunity out.
 * Owns the open/prefill state for AnalyzeProductModal so the typed idea carries straight
 * into the existing scoring form instead of requiring the name to be retyped.
 */
export function MarketScannerHero({ dict, locked }: { dict: LanguageDictionary; locked: boolean }) {
  const [idea, setIdea] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [lockedModalOpen, setLockedModalOpen] = useState(false);
  const copy = dict.products.marketScanner;

  function handleAnalyze(event: FormEvent) {
    event.preventDefault();
    if (locked) {
      setLockedModalOpen(true);
      return;
    }
    setModalOpen(true);
  }

  return (
    <Card className="border-orange-500/20 bg-gradient-to-br from-white via-white to-amber-50/60 dark:from-stone-950/80 dark:via-stone-950/80 dark:to-orange-950/20">
      <LockedFeatureModal open={lockedModalOpen} onClose={() => setLockedModalOpen(false)} />
      <AnalyzeProductModal dict={dict} locked={locked} initialName={idea} open={modalOpen} onOpenChange={setModalOpen} hideTrigger />

      <div className="flex items-center gap-2">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-orange-500/30 bg-orange-500/10">
          <Radar className="h-4 w-4 text-orange-600 dark:text-orange-400" />
        </div>
        <div>
          <p className="text-lg font-semibold text-stone-900 dark:text-stone-50">{copy.title}</p>
          <p className="text-sm text-stone-600 dark:text-stone-400">{copy.subtitle}</p>
        </div>
      </div>

      <form onSubmit={handleAnalyze} className="mt-5 flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          placeholder={copy.inputPlaceholder}
          className="w-full flex-1 rounded-xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-900 placeholder-stone-400 outline-none transition-colors duration-200 focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/30 dark:border-stone-800 dark:bg-stone-950/60 dark:text-stone-100 dark:placeholder-stone-500"
        />
        <button
          type="submit"
          className="flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-5 py-3 text-sm font-semibold text-white transition-opacity duration-200 hover:opacity-90"
        >
          <Radar className="h-4 w-4" />
          {copy.analyzeButton}
        </button>
      </form>
    </Card>
  );
}
