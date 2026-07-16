import { LeadStatus } from "../../generated/prisma/client";
import { HOT_LEAD_SCORE_THRESHOLD, QUALIFIED_THRESHOLD, APPOINTMENT_THRESHOLD } from "./constants";
import {
  SIGNAL_CATEGORIES,
  URGENCY_PHRASES,
  URGENCY_WEIGHT_PER_HIT,
  URGENCY_MAX_HITS,
  NEGATION_WORDS,
  COMBINATION_BONUSES,
  STAGE_PRIORITY,
  type BuyingStage,
  type SignalCategory,
} from "./intent-phrases";
import { encodeIntentAnalysis, type IntentAnalysisSignal } from "./intent-analysis-format";

export { HOT_LEAD_SCORE_THRESHOLD, QUALIFIED_THRESHOLD, APPOINTMENT_THRESHOLD };

// Points deducted per matched hedge/objection signal (direct NEGATIVE-category phrase, or a
// positive phrase caught by negation, e.g. "not ready to buy"). Derived from the NEGATIVE
// category's own configured weight so there's a single source of truth for how hard hedging
// language pulls a score down.
const NEGATIVE_HIT_WEIGHT = Math.abs(SIGNAL_CATEGORIES.NEGATIVE.weight);

// Base weight per high-value niche, mirrors the intake form's niche selector values.
const NICHE_BASE_SCORE: Record<string, number> = {
  Clinica: 60,
  BienesRaices: 70,
  Seguros: 55,
  Abogados: 75,
  Autos: 65,
};

// clientIntent doubles as the "buying stage" the message signals. GENERAL_INQUIRY is a
// distinct fallback for messages with zero detected signals (kept separate from
// EARLY_RESEARCH, which implies *some* exploratory signal was actually detected).
export type ClientIntentCode = BuyingStage | "GENERAL_INQUIRY";

export type RecommendedActionCode =
  | "CONTACT_IMMEDIATELY"
  | "CONFIRM_APPOINTMENT"
  | "SCHEDULE_FOLLOWUP"
  | "NURTURE_SEQUENCE";

export interface MatchedSignal {
  category: SignalCategory;
  phrase: string;
  weight: number;
}

export interface AppliedComboBonus {
  id: string;
  label: string;
  bonus: number;
}

export interface ScoringSignals {
  matchedSignals: MatchedSignal[];
  negativeSignals: MatchedSignal[];
  urgencyHits: string[];
  comboBonuses: AppliedComboBonus[];
  // null when no positive-category phrase matched at all.
  stage: BuyingStage | null;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

interface PhraseHit {
  phrase: string;
  index: number;
}

function findPhraseHits(normalizedMessage: string, phrases: string[]): PhraseHit[] {
  const hits: PhraseHit[] = [];
  for (const phrase of phrases) {
    const pattern = new RegExp(`\\b${escapeRegExp(phrase.trim())}\\b`, "i");
    const match = pattern.exec(normalizedMessage);
    if (match) hits.push({ phrase: phrase.trim(), index: match.index });
  }
  return hits;
}

// Looks at the handful of words immediately before a match for a negation word, so "not ready
// to buy" doesn't score as a positive READY_TO_BUY signal.
function isNegated(normalizedMessage: string, matchIndex: number): boolean {
  const windowStart = Math.max(0, matchIndex - 40);
  const preceding = normalizedMessage.slice(windowStart, matchIndex);
  const words = preceding.split(/\s+/).slice(-6);
  return words.some((word) => NEGATION_WORDS.includes(word.replace(/[^a-z']/g, "")));
}

export function calculateLeadScore(
  nicho: string,
  message: string,
): { score: number; matchedKeywords: string[]; signals: ScoringSignals } {
  const baseScore = NICHE_BASE_SCORE[nicho] ?? 40;
  const normalizedMessage = message.toLowerCase();

  const matchedSignals: MatchedSignal[] = [];
  const negativeSignals: MatchedSignal[] = [];

  for (const categoryName of Object.keys(SIGNAL_CATEGORIES) as SignalCategory[]) {
    const config = SIGNAL_CATEGORIES[categoryName];
    const hits = findPhraseHits(normalizedMessage, config.phrases);
    for (const hit of hits) {
      if (categoryName === "NEGATIVE") {
        negativeSignals.push({ category: categoryName, phrase: hit.phrase, weight: config.weight });
        continue;
      }
      if (isNegated(normalizedMessage, hit.index)) {
        negativeSignals.push({
          category: "NEGATIVE",
          phrase: `not ${hit.phrase}`,
          weight: NEGATIVE_HIT_WEIGHT,
        });
        continue;
      }
      matchedSignals.push({ category: categoryName, phrase: hit.phrase, weight: config.weight });
    }
  }

  const urgencyHits = findPhraseHits(normalizedMessage, URGENCY_PHRASES)
    .filter((hit) => !isNegated(normalizedMessage, hit.index))
    .map((hit) => hit.phrase);
  const urgencyBonus = Math.min(urgencyHits.length, URGENCY_MAX_HITS) * URGENCY_WEIGHT_PER_HIT;

  // Weight is per-category (not per-phrase), so only the first hit in a category counts at
  // full weight; additional phrases in the same category are diminishing-returns evidence
  // that the signal is genuine rather than a one-off word choice.
  const categoriesSeen = new Set<SignalCategory>();
  let positiveScore = 0;
  let extraSameCategoryHits = 0;
  for (const signal of matchedSignals) {
    if (categoriesSeen.has(signal.category)) {
      extraSameCategoryHits += 1;
    } else {
      categoriesSeen.add(signal.category);
      positiveScore += signal.weight;
    }
  }
  positiveScore += Math.min(extraSameCategoryHits, 3) * 2;

  const negativeScore = Math.min(negativeSignals.length, 3) * NEGATIVE_HIT_WEIGHT;

  const comboBonuses: AppliedComboBonus[] = [];
  for (const rule of COMBINATION_BONUSES) {
    const groupsSatisfied = rule.requiresAllOf.every((group) => group.some((cat) => categoriesSeen.has(cat)));
    const urgencyOk = !rule.requiresUrgency || urgencyHits.length > 0;
    if (groupsSatisfied && urgencyOk) {
      comboBonuses.push({ id: rule.id, label: rule.label, bonus: rule.bonus });
    }
  }
  const comboBonusTotal = comboBonuses.reduce((sum, combo) => sum + combo.bonus, 0);

  const rawScore = baseScore + positiveScore + urgencyBonus + comboBonusTotal - negativeScore;
  const score = Math.min(100, Math.max(0, Math.round(rawScore)));

  let stage: BuyingStage | null = null;
  for (const signal of matchedSignals) {
    const signalStage = SIGNAL_CATEGORIES[signal.category].stage;
    if (!signalStage) continue;
    if (!stage || STAGE_PRIORITY[signalStage] > STAGE_PRIORITY[stage]) stage = signalStage;
  }

  // A hedge/objection signal alongside active comparison-shopping language means the buyer is
  // still comparing vendors, even if a demo/pricing request also matched a later-funnel
  // category -- caps the reported stage at COMPARING_OPTIONS instead of overstating readiness.
  if (
    categoriesSeen.has("COMPARISON") &&
    negativeSignals.length > 0 &&
    stage &&
    STAGE_PRIORITY[stage] > STAGE_PRIORITY.COMPARING_OPTIONS
  ) {
    stage = "COMPARING_OPTIONS";
  }

  const matchedKeywords = matchedSignals.map((signal) => signal.phrase);

  return {
    score,
    matchedKeywords,
    signals: { matchedSignals, negativeSignals, urgencyHits, comboBonuses, stage },
  };
}

export function deriveLeadStatus(score: number): LeadStatus {
  if (score >= APPOINTMENT_THRESHOLD) return LeadStatus.CITA_AGENDADA;
  if (score >= QUALIFIED_THRESHOLD) return LeadStatus.CALIFICADO;
  return LeadStatus.PENDIENTE;
}

export interface AiAnalysis {
  clientIntent: ClientIntentCode;
  recommendedAction: RecommendedActionCode;
  confidenceScore: number;
}

// Deterministic, rule-based "AI" analysis derived from the matched signal categories, buying
// stage, urgency, and score. clientIntent/recommendedAction are stable codes (not
// pre-rendered sentences) so they can be translated at render time regardless of which locale
// a dashboard user is in later.
export function deriveAiAnalysis(status: LeadStatus, signals: ScoringSignals): AiAnalysis {
  const clientIntent: ClientIntentCode =
    signals.stage ?? (signals.negativeSignals.length > 0 ? "EARLY_RESEARCH" : "GENERAL_INQUIRY");

  const isLateStage = clientIntent === "READY_TO_BUY" || clientIntent === "PURCHASING";
  let recommendedAction: RecommendedActionCode;
  if (isLateStage && (signals.urgencyHits.length > 0 || status === LeadStatus.CITA_AGENDADA)) {
    recommendedAction = "CONTACT_IMMEDIATELY";
  } else if (status === LeadStatus.CITA_AGENDADA) {
    recommendedAction = "CONFIRM_APPOINTMENT";
  } else if (status === LeadStatus.CALIFICADO) {
    recommendedAction = "SCHEDULE_FOLLOWUP";
  } else {
    recommendedAction = "NURTURE_SEQUENCE";
  }

  // Confidence grows with the number of distinct signal categories, urgency corroboration, and
  // a combo bonus firing (multiple independent signals agreeing is stronger evidence than one
  // signal alone); conflicting/negative signals pull it back down.
  const distinctPositiveCategories = new Set(signals.matchedSignals.map((s) => s.category)).size;
  let confidence =
    0.3 +
    Math.min(distinctPositiveCategories, 5) * 0.09 +
    Math.min(signals.urgencyHits.length, 2) * 0.05 +
    (signals.comboBonuses.length > 0 ? 0.15 : 0);
  if (signals.negativeSignals.length > 0) {
    confidence -= 0.25 * Math.min(signals.negativeSignals.length, 2);
  }
  const confidenceScore = Math.min(1, Math.max(0, Math.round(confidence * 100) / 100));

  return { clientIntent, recommendedAction, confidenceScore };
}

export function confidenceLabel(confidenceScore: number): "High" | "Medium" | "Low" {
  if (confidenceScore >= 0.8) return "High";
  if (confidenceScore >= 0.55) return "Medium";
  return "Low";
}

// Builds the human-facing "why did the AI give this score" explanation. The return type is
// still `string` (same DB column / API field as before), but the content is now a structured,
// stable-code payload (see ./intent-analysis-format.ts) rather than a pre-rendered English
// sentence — the UI decodes and translates it at render time, the same way clientIntent/
// recommendedAction are already stable codes translated at render time (see deriveAiAnalysis
// above) instead of baked-in prose.
export function buildIntentAnalysis(
  nicho: string,
  score: number,
  signals: ScoringSignals,
  confidenceScore: number,
): string {
  const seenPositiveCategories = new Set<SignalCategory>();
  const positiveSignals: IntentAnalysisSignal[] = [];
  for (const signal of signals.matchedSignals) {
    if (seenPositiveCategories.has(signal.category)) continue;
    seenPositiveCategories.add(signal.category);
    positiveSignals.push({ category: signal.category, phrase: signal.phrase });
  }

  const negativeSignals: IntentAnalysisSignal[] = signals.negativeSignals
    .slice(0, 5)
    .map((signal) => ({ category: signal.category, phrase: signal.phrase }));

  return encodeIntentAnalysis({
    nicho,
    score,
    positiveSignals,
    negativeSignals,
    urgencyHits: signals.urgencyHits.slice(0, 5),
    comboBonuses: signals.comboBonuses.map((combo) => ({ id: combo.id, bonus: combo.bonus })),
    stage: signals.stage,
    confidenceScore,
  });
}
