// Kept dependency-free (no Prisma import) so client components can import it directly
// without pulling the Prisma runtime into the browser bundle.
export const STRONG_OPPORTUNITY_THRESHOLD = 75;
export const WORTH_TESTING_THRESHOLD = 55;
export const CAUTION_THRESHOLD = 35;

// Evaluation Pipeline: mirrors the EvaluationStatus Prisma enum as a plain string-literal
// tuple, same reason as above — client components need these without importing the Prisma
// client.
export const EVALUATION_STATUS_OPTIONS = ["NEW", "RESEARCHING", "VALIDATED", "SOURCING", "REJECTED"] as const;
export type EvaluationStatusCode = (typeof EVALUATION_STATUS_OPTIONS)[number];

export const EVALUATION_STATUS_BADGE_VARIANT: Record<EvaluationStatusCode, "neutral" | "success" | "warning" | "info"> = {
  NEW: "neutral",
  RESEARCHING: "info",
  VALIDATED: "success",
  SOURCING: "warning",
  REJECTED: "neutral",
};

// The activity types that represent an actual team action worth showing on the Team
// Performance timeline (see lib/products/queries.ts's getTeamActivityFeed) — deliberately
// excludes system/billing/auth-adjacent ActivityLog types. Kept here (not queries.ts, same
// reason as above) so the client-side Activity Type filter can use these values without
// pulling the Prisma runtime into the browser bundle.
export const TEAM_ACTIVITY_TYPES = [
  "PRODUCT_CREATED",
  "PRODUCT_ANALYZED",
  "PRODUCT_STATUS_CHANGED",
  "PRODUCT_WATCHLISTED",
  "PRODUCT_VALIDATED",
  "PRODUCT_REJECTED",
  "NOTE_ADDED",
] as const;
export type TeamActivityType = (typeof TEAM_ACTIVITY_TYPES)[number];

// Maps a free-text Product.category value to the dictionary key used to render its translated
// label/icon. Anything not in this table falls back to rendering the raw category string —
// mirrors the old fork's NICHE_LABEL_KEYS pattern, but a suggestion list rather than a fixed
// selector's full option set (sellers can type any category).
export const CATEGORY_LABEL_KEYS: Record<
  string,
  "electronics" | "homeGarden" | "fashion" | "beauty" | "toysGames" | "sportsOutdoors" | "automotive" | "babyKids" | "petSupplies" | "other"
> = {
  Electronics: "electronics",
  HomeGarden: "homeGarden",
  Fashion: "fashion",
  Beauty: "beauty",
  ToysGames: "toysGames",
  SportsOutdoors: "sportsOutdoors",
  Automotive: "automotive",
  BabyKids: "babyKids",
  PetSupplies: "petSupplies",
  Other: "other",
};

export const COMPETITION_LEVEL_OPTIONS = ["LOW", "MEDIUM", "HIGH"] as const;
export const DEMAND_LEVEL_OPTIONS = ["LOW", "MEDIUM", "HIGH"] as const;
export type CompetitionLevel = (typeof COMPETITION_LEVEL_OPTIONS)[number];
export type DemandLevel = (typeof DEMAND_LEVEL_OPTIONS)[number];
