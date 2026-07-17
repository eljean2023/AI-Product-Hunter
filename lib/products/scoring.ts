import { STRONG_OPPORTUNITY_THRESHOLD, WORTH_TESTING_THRESHOLD, CAUTION_THRESHOLD } from "./constants";
import {
  MARGIN_TIERS,
  DEMAND_WEIGHTS,
  COMPETITION_WEIGHTS,
  PRICE_BANDS,
  COMBINATION_BONUSES,
  type MarketSignalHit,
  type MarketSignalCategory,
} from "./signal-rules";
import { encodeMarketAnalysis, type MarketAnalysisSignal } from "./analysis-format";

export { STRONG_OPPORTUNITY_THRESHOLD, WORTH_TESTING_THRESHOLD, CAUTION_THRESHOLD };

const BASE_SCORE = 50;

export type ProductRecommendationCode = "STRONG_OPPORTUNITY" | "WORTH_TESTING" | "PROCEED_WITH_CAUTION" | "HIGH_RISK";

export interface ScoreProductInput {
  category: string;
  supplierCost: number | null;
  sellingPrice: number | null;
  competitionLevel: "LOW" | "MEDIUM" | "HIGH" | null;
  estimatedDemand: "LOW" | "MEDIUM" | "HIGH" | null;
}

export interface AppliedComboBonus {
  id: string;
  label: string;
  bonus: number;
}

export interface ScoringSignals {
  hits: MarketSignalHit[];
  comboBonuses: AppliedComboBonus[];
  marginPct: number | null;
}

function marginTierFor(marginPct: number) {
  return MARGIN_TIERS.find((tier) => marginPct >= tier.minMarginPct) ?? MARGIN_TIERS[MARGIN_TIERS.length - 1];
}

function priceBandFor(sellingPrice: number) {
  return PRICE_BANDS.find((band) => band.maxPrice === null || sellingPrice <= band.maxPrice) ?? PRICE_BANDS[PRICE_BANDS.length - 1];
}

export function calculateOpportunityScore(input: ScoreProductInput): { score: number; signals: ScoringSignals } {
  const marginPct =
    input.supplierCost !== null && input.sellingPrice !== null && input.sellingPrice > 0
      ? (input.sellingPrice - input.supplierCost) / input.sellingPrice
      : null;

  const hits: MarketSignalHit[] = [];

  if (marginPct !== null) {
    const tier = marginTierFor(marginPct);
    hits.push({ category: "MARGIN_HEALTH", weight: tier.weight, detail: tier.detail });
  }

  if (input.estimatedDemand) {
    const demand = DEMAND_WEIGHTS[input.estimatedDemand];
    hits.push({ category: "DEMAND_LEVEL", weight: demand.weight, detail: demand.detail });
  }

  if (input.competitionLevel) {
    const competition = COMPETITION_WEIGHTS[input.competitionLevel];
    hits.push({ category: "COMPETITION_LEVEL", weight: competition.weight, detail: competition.detail });
  }

  if (input.sellingPrice !== null) {
    const band = priceBandFor(input.sellingPrice);
    hits.push({ category: "PRICE_POSITIONING", weight: band.weight, detail: band.detail });
  }

  const comboBonuses: AppliedComboBonus[] = [];
  for (const rule of COMBINATION_BONUSES) {
    if (rule.matches({ demand: input.estimatedDemand, competition: input.competitionLevel, marginPct })) {
      comboBonuses.push({ id: rule.id, label: rule.label, bonus: rule.bonus });
    }
  }

  const signalTotal = hits.reduce((sum, hit) => sum + hit.weight, 0);
  const comboTotal = comboBonuses.reduce((sum, combo) => sum + combo.bonus, 0);
  const rawScore = BASE_SCORE + signalTotal + comboTotal;
  const score = Math.min(100, Math.max(0, Math.round(rawScore)));

  return { score, signals: { hits, comboBonuses, marginPct } };
}

export function deriveProductRecommendation(score: number): ProductRecommendationCode {
  if (score >= STRONG_OPPORTUNITY_THRESHOLD) return "STRONG_OPPORTUNITY";
  if (score >= WORTH_TESTING_THRESHOLD) return "WORTH_TESTING";
  if (score >= CAUTION_THRESHOLD) return "PROCEED_WITH_CAUTION";
  return "HIGH_RISK";
}

// Confidence grows with how many of the optional inputs were actually supplied (a score built
// from cost+price+demand+competition is stronger evidence than one built from category alone)
// and with a combo bonus firing (multiple independent signals agreeing).
export function deriveConfidenceScore(input: ScoreProductInput, signals: ScoringSignals): number {
  const providedCount = [input.supplierCost, input.sellingPrice, input.competitionLevel, input.estimatedDemand].filter(
    (value) => value !== null,
  ).length;
  let confidence = 0.3 + providedCount * 0.15;
  if (signals.comboBonuses.length > 0) confidence += 0.1;
  return Math.min(1, Math.max(0, Math.round(confidence * 100) / 100));
}

export function confidenceLabel(confidenceScore: number): "High" | "Medium" | "Low" {
  if (confidenceScore >= 0.8) return "High";
  if (confidenceScore >= 0.55) return "Medium";
  return "Low";
}

// Builds the human-facing "why is this interesting or risky" explanation. Same DB column /
// `string` type as before — the content is a structured, stable-code payload (see
// ./analysis-format.ts) the UI decodes and translates at render time, the same way
// deriveProductRecommendation's return value is a stable code rather than pre-rendered prose.
export function buildMarketAnalysis(category: string, score: number, signals: ScoringSignals, confidenceScore: number): string {
  const signalPayload: MarketAnalysisSignal[] = signals.hits.map((hit) => ({
    category: hit.category as MarketSignalCategory,
    weight: hit.weight,
    detail: hit.detail,
  }));

  return encodeMarketAnalysis({
    category,
    score,
    signals: signalPayload,
    comboBonuses: signals.comboBonuses.map((combo) => ({ id: combo.id, bonus: combo.bonus })),
    confidenceScore,
  });
}
