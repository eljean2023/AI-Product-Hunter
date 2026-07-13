// Kept dependency-free (no Prisma import) so client components can import it directly
// without pulling the Prisma runtime into the browser bundle.
export const HOT_LEAD_SCORE_THRESHOLD = 80;
export const QUALIFIED_THRESHOLD = 70;
export const APPOINTMENT_THRESHOLD = 85;

// Follow-up Assistant: mirrors the SalesStatus/NextActionType Prisma enums as plain string
// literals (same reason as above — leads-filters.tsx and other client components need these
// without importing the Prisma client).
export const SALES_STATUS_OPTIONS = [
  "NEW",
  "ATTEMPTED_CONTACT",
  "CONTACTED",
  "FOLLOW_UP_SCHEDULED",
  "NEGOTIATING",
  "WON",
  "LOST",
] as const;

export const NEXT_ACTION_OPTIONS = ["CALL", "EMAIL", "WHATSAPP", "MEETING", "DEMO", "PROPOSAL", "OTHER"] as const;

export type SalesStatusCode = (typeof SALES_STATUS_OPTIONS)[number];
export type NextActionCode = (typeof NEXT_ACTION_OPTIONS)[number];

// The activity types that represent an actual sales-team action worth showing on the Team
// Performance timeline (see lib/leads/queries.ts's getTeamActivityFeed) — deliberately
// excludes system/billing/auth-adjacent ActivityLog types. Kept here (not queries.ts, same
// reason as above) so the client-side Activity Type filter can use these values without
// pulling the Prisma runtime into the browser bundle.
export const TEAM_ACTIVITY_TYPES = [
  "LEAD_ASSIGNED",
  "LEAD_REASSIGNED",
  "NOTE_ADDED",
  "SALES_STATUS_CHANGED",
  "LEAD_WON",
  "LEAD_LOST",
  "FOLLOWUP_SCHEDULED",
] as const;
export type TeamActivityType = (typeof TEAM_ACTIVITY_TYPES)[number];

export const SALES_STATUS_BADGE_VARIANT: Record<(typeof SALES_STATUS_OPTIONS)[number], "neutral" | "success" | "warning" | "info"> = {
  NEW: "neutral",
  ATTEMPTED_CONTACT: "neutral",
  CONTACTED: "info",
  FOLLOW_UP_SCHEDULED: "info",
  NEGOTIATING: "warning",
  WON: "success",
  LOST: "neutral",
};

// Maps the `nicho` value stored on a Lead to the dictionary key used to render its
// translated label. Mirrors the intake form's niche selector values.
export const NICHE_LABEL_KEYS: Record<string, "clinic" | "realEstate" | "insurance" | "lawFirm" | "autoDealership"> = {
  Clinica: "clinic",
  BienesRaices: "realEstate",
  Seguros: "insurance",
  Abogados: "lawFirm",
  Autos: "autoDealership",
};
