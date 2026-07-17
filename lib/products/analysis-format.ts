// Structured encoding for the `marketAnalysis` explanation field. The DB column is a plain
// `string` — it carries a small JSON payload of stable signal codes (not pre-rendered English
// prose) so the UI can translate and format it at render time. Mirrors the old fork's
// intent-analysis-format.ts ("stable code, translate at render time") pattern.
import type { MarketSignalCategory } from "./signal-rules";

export interface MarketAnalysisSignal {
  category: MarketSignalCategory;
  weight: number;
  detail: string;
}

export interface MarketAnalysisCombo {
  id: string;
  bonus: number;
}

export interface StructuredMarketAnalysis {
  v: 1;
  category: string;
  score: number;
  signals: MarketAnalysisSignal[];
  comboBonuses: MarketAnalysisCombo[];
  confidenceScore: number;
}

export function encodeMarketAnalysis(payload: Omit<StructuredMarketAnalysis, "v">): string {
  return JSON.stringify({ v: 1, ...payload });
}

function isMarketAnalysisSignal(value: unknown): value is MarketAnalysisSignal {
  return (
    !!value &&
    typeof value === "object" &&
    typeof (value as MarketAnalysisSignal).category === "string" &&
    typeof (value as MarketAnalysisSignal).weight === "number" &&
    typeof (value as MarketAnalysisSignal).detail === "string"
  );
}

export function decodeMarketAnalysis(raw: string | null | undefined): StructuredMarketAnalysis | null {
  if (!raw) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object") return null;
  const candidate = parsed as Partial<StructuredMarketAnalysis>;
  if (
    candidate.v !== 1 ||
    typeof candidate.category !== "string" ||
    typeof candidate.score !== "number" ||
    !Array.isArray(candidate.signals) ||
    !Array.isArray(candidate.comboBonuses) ||
    typeof candidate.confidenceScore !== "number"
  ) {
    return null;
  }
  if (!candidate.signals.every(isMarketAnalysisSignal)) return null;

  return {
    v: 1,
    category: candidate.category,
    score: candidate.score,
    signals: candidate.signals,
    comboBonuses: candidate.comboBonuses.filter(
      (combo): combo is MarketAnalysisCombo =>
        !!combo && typeof combo === "object" && typeof combo.id === "string" && typeof combo.bonus === "number",
    ),
    confidenceScore: candidate.confidenceScore,
  };
}
