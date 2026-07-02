// Kept dependency-free (no Prisma import) so client components can import it directly
// without pulling the Prisma runtime into the browser bundle.
export const HOT_LEAD_SCORE_THRESHOLD = 80;
export const QUALIFIED_THRESHOLD = 70;
export const APPOINTMENT_THRESHOLD = 85;

// Maps the `nicho` value stored on a Lead to the dictionary key used to render its
// translated label. Mirrors the intake form's niche selector values.
export const NICHE_LABEL_KEYS: Record<string, "clinic" | "realEstate" | "insurance" | "lawFirm" | "autoDealership"> = {
  Clinica: "clinic",
  BienesRaices: "realEstate",
  Seguros: "insurance",
  Abogados: "lawFirm",
  Autos: "autoDealership",
};
