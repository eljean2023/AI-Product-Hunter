// Data-driven market-signal rule table for the opportunity scoring engine (./scoring.ts).
//
// Mirrors the shape of the old fork's intent-phrases.ts (category -> weight, plus a
// combination-bonus rule list) but evaluates structured numeric/categorical product inputs
// instead of free-text keyword matching — there's no message to parse here, just a cost/price/
// competition/demand snapshot the seller typed in. Growing the rule set is a matter of adding
// a tier or a combo rule here, never touching the scoring algorithm itself.

export type MarketSignalCategory =
  | "MARGIN_HEALTH"
  | "DEMAND_LEVEL"
  | "COMPETITION_LEVEL"
  | "PRICE_POSITIONING";

export interface MarketSignalHit {
  category: MarketSignalCategory;
  weight: number;
  detail: string;
}

// Margin tiers, evaluated top-down (first matching tier wins). marginPct is a fraction
// (0.30 = 30%), computed by the caller from supplierCost/sellingPrice when both are present.
export interface MarginTier {
  minMarginPct: number;
  weight: number;
  detail: string;
}

export const MARGIN_TIERS: MarginTier[] = [
  { minMarginPct: 0.5, weight: 30, detail: "Excellent margin (50%+) — plenty of room to absorb fees and ad spend." },
  { minMarginPct: 0.3, weight: 18, detail: "Healthy margin (30-50%)." },
  { minMarginPct: 0.15, weight: 5, detail: "Thin but workable margin (15-30%)." },
  { minMarginPct: 0, weight: -10, detail: "Very thin margin (under 15%) — little room for MELI fees, ads, or returns." },
  { minMarginPct: -Infinity, weight: -30, detail: "Negative margin — selling price doesn't cover supplier cost." },
];

export const DEMAND_WEIGHTS: Record<"LOW" | "MEDIUM" | "HIGH", { weight: number; detail: string }> = {
  HIGH: { weight: 25, detail: "High estimated demand." },
  MEDIUM: { weight: 8, detail: "Moderate estimated demand." },
  LOW: { weight: -15, detail: "Low estimated demand — may be hard to move volume." },
};

// Competition is inverted relative to demand: a crowded listing space is a headwind, not a
// signal of a healthy market.
export const COMPETITION_WEIGHTS: Record<"LOW" | "MEDIUM" | "HIGH", { weight: number; detail: string }> = {
  LOW: { weight: 20, detail: "Low competition — fewer sellers to out-price or out-rank." },
  MEDIUM: { weight: 0, detail: "Moderate competition." },
  HIGH: { weight: -20, detail: "High competition — crowded listings, likely price pressure." },
};

// Price-band heuristics tuned for Mercado Libre-style marketplace behavior: very low price
// points carry outsized shipping/fee drag relative to unit economics; very high price points
// see slower turnover and more buyer hesitation. Evaluated top-down, first match wins.
export interface PriceBand {
  maxPrice: number | null; // null = no upper bound
  weight: number;
  detail: string;
}

export const PRICE_BANDS: PriceBand[] = [
  { maxPrice: 10, weight: -8, detail: "Very low price point — shipping/fee costs eat a large share of each sale." },
  { maxPrice: 60, weight: 8, detail: "Sweet-spot price range for considered marketplace purchases." },
  { maxPrice: 150, weight: 0, detail: "Mid-range price point." },
  { maxPrice: null, weight: -5, detail: "High price point — slower turnover, more buyer hesitation." },
];

export interface CombinationBonusRule {
  id: string;
  label: string;
  bonus: number;
  // Every predicate in the list must hold for the rule to fire (all AND'ed).
  matches: (input: { demand: "LOW" | "MEDIUM" | "HIGH" | null; competition: "LOW" | "MEDIUM" | "HIGH" | null; marginPct: number | null }) => boolean;
}

export const COMBINATION_BONUSES: CombinationBonusRule[] = [
  {
    id: "golden_opportunity",
    label: "High demand, low competition, and a healthy margin",
    bonus: 15,
    matches: ({ demand, competition, marginPct }) =>
      demand === "HIGH" && competition === "LOW" && marginPct !== null && marginPct >= 0.3,
  },
  {
    id: "saturated_low_demand",
    label: "Low demand in a crowded market",
    bonus: -15,
    matches: ({ demand, competition }) => demand === "LOW" && competition === "HIGH",
  },
  {
    id: "race_to_bottom",
    label: "Thin margin in a highly competitive market",
    bonus: -10,
    matches: ({ competition, marginPct }) => competition === "HIGH" && marginPct !== null && marginPct < 0.15,
  },
];
