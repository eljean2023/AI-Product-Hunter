// Maps raw product fields to a coarse positive/neutral/negative tier for the Product Explorer
// card's signal strip — reuses the same weight tables the scoring engine (./scoring.ts) is
// built from, so a card's color-coding can never drift from what the score actually rewards.
// Kept dependency-free (no UI imports), same reason as ./constants.ts: this stays usable from
// both server and client code without pulling anything extra into the bundle.
import { MARGIN_TIERS, DEMAND_WEIGHTS, COMPETITION_WEIGHTS, PRICE_BANDS } from "./signal-rules";

export type SignalTier = "positive" | "neutral" | "negative";

function tierFromWeight(weight: number): SignalTier {
  if (weight > 0) return "positive";
  if (weight < 0) return "negative";
  return "neutral";
}

export function marginTier(marginPct: number | null): SignalTier | null {
  if (marginPct === null) return null;
  const tier = MARGIN_TIERS.find((t) => marginPct >= t.minMarginPct) ?? MARGIN_TIERS[MARGIN_TIERS.length - 1];
  return tierFromWeight(tier.weight);
}

export function demandTier(level: "LOW" | "MEDIUM" | "HIGH" | null): SignalTier | null {
  if (!level) return null;
  return tierFromWeight(DEMAND_WEIGHTS[level].weight);
}

export function competitionTier(level: "LOW" | "MEDIUM" | "HIGH" | null): SignalTier | null {
  if (!level) return null;
  return tierFromWeight(COMPETITION_WEIGHTS[level].weight);
}

export type PriceBandCode = "low" | "sweet" | "mid" | "high";

const PRICE_BAND_CODES: PriceBandCode[] = ["low", "sweet", "mid", "high"];

export function priceBand(sellingPrice: number | null): { code: PriceBandCode; tier: SignalTier } | null {
  if (sellingPrice === null) return null;
  const index = PRICE_BANDS.findIndex((band) => band.maxPrice === null || sellingPrice <= band.maxPrice);
  const resolvedIndex = index === -1 ? PRICE_BANDS.length - 1 : index;
  return { code: PRICE_BAND_CODES[resolvedIndex], tier: tierFromWeight(PRICE_BANDS[resolvedIndex].weight) };
}
