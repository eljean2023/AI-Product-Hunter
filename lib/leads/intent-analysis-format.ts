// Structured encoding for the `intentAnalysis` explanation field. The DB column and API field
// are still a plain `string` (never changed) — what changed is that the string now carries a
// small JSON payload of stable signal/category codes instead of a pre-rendered English
// sentence, so the UI can translate and format it at render time (same "stable code, translate
// at render time" pattern already used for clientIntent/recommendedAction in ./scoring.ts).
//
// Leads created before this existed have a plain-English `intentAnalysis` string already
// persisted — decodeIntentAnalysis() returns null for anything that isn't this shape, and
// callers fall back to rendering that legacy string as-is.
import type { SignalCategory, BuyingStage } from "./intent-phrases";

export interface IntentAnalysisSignal {
  category: SignalCategory;
  phrase: string;
}

export interface IntentAnalysisCombo {
  id: string;
  bonus: number;
}

export interface StructuredIntentAnalysis {
  v: 1;
  nicho: string;
  score: number;
  positiveSignals: IntentAnalysisSignal[];
  negativeSignals: IntentAnalysisSignal[];
  urgencyHits: string[];
  comboBonuses: IntentAnalysisCombo[];
  stage: BuyingStage | null;
  confidenceScore: number;
}

export function encodeIntentAnalysis(payload: Omit<StructuredIntentAnalysis, "v">): string {
  return JSON.stringify({ v: 1, ...payload });
}

function isIntentAnalysisSignal(value: unknown): value is IntentAnalysisSignal {
  return (
    !!value &&
    typeof value === "object" &&
    typeof (value as IntentAnalysisSignal).category === "string" &&
    typeof (value as IntentAnalysisSignal).phrase === "string"
  );
}

export function decodeIntentAnalysis(raw: string | null | undefined): StructuredIntentAnalysis | null {
  if (!raw) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object") return null;
  const candidate = parsed as Partial<StructuredIntentAnalysis>;
  if (
    candidate.v !== 1 ||
    typeof candidate.nicho !== "string" ||
    typeof candidate.score !== "number" ||
    !Array.isArray(candidate.positiveSignals) ||
    !Array.isArray(candidate.negativeSignals) ||
    !Array.isArray(candidate.urgencyHits) ||
    !Array.isArray(candidate.comboBonuses) ||
    typeof candidate.confidenceScore !== "number"
  ) {
    return null;
  }
  if (!candidate.positiveSignals.every(isIntentAnalysisSignal)) return null;
  if (!candidate.negativeSignals.every(isIntentAnalysisSignal)) return null;

  return {
    v: 1,
    nicho: candidate.nicho,
    score: candidate.score,
    positiveSignals: candidate.positiveSignals,
    negativeSignals: candidate.negativeSignals,
    urgencyHits: candidate.urgencyHits.filter((hit): hit is string => typeof hit === "string"),
    comboBonuses: candidate.comboBonuses.filter(
      (combo): combo is IntentAnalysisCombo =>
        !!combo && typeof combo === "object" && typeof combo.id === "string" && typeof combo.bonus === "number",
    ),
    stage: (candidate.stage as BuyingStage | null) ?? null,
    confidenceScore: candidate.confidenceScore,
  };
}
