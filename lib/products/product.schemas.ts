import { z } from "zod";
import { COMPETITION_LEVEL_OPTIONS, DEMAND_LEVEL_OPTIONS, EVALUATION_STATUS_OPTIONS } from "./constants";

// Money/percentage inputs come off <input type="number"> fields as strings; empty means "not
// provided" (not zero) so the scoring engine can tell "unknown" apart from "$0".
const optionalMoney = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? value : undefined))
  .refine((value) => value === undefined || (!Number.isNaN(Number(value)) && Number(value) >= 0), {
    message: "Enter a valid non-negative amount.",
  })
  .transform((value) => (value === undefined ? null : Number(value)));

// "Search a product/category" — the MVP's core add/analyze flow.
export const analyzeProductSchema = z.object({
  name: z.string().trim().min(1, "Product name is required.").max(200),
  category: z.string().trim().min(1, "Category is required.").max(100),
  supplierCost: optionalMoney,
  sellingPrice: optionalMoney,
  competitionLevel: z.enum(COMPETITION_LEVEL_OPTIONS).optional().transform((v) => v ?? null),
  estimatedDemand: z.enum(DEMAND_LEVEL_OPTIONS).optional().transform((v) => v ?? null),
});

export type AnalyzeProductPayload = z.infer<typeof analyzeProductSchema>;

export const addProductNoteSchema = z.object({
  body: z.string().trim().min(1, "Note cannot be empty.").max(2000, "Note is too long."),
});

export type AddProductNotePayload = z.infer<typeof addProductNoteSchema>;

// Product Evaluation Pipeline card on the product detail page.
export const updateEvaluationSchema = z.object({
  evaluationStatus: z.enum(EVALUATION_STATUS_OPTIONS),
  nextStep: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((value) => (value ? value : undefined)),
  reviewAt: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? value : undefined))
    .refine((value) => value === undefined || !Number.isNaN(Date.parse(value)), {
      message: "Enter a valid review date and time.",
    }),
});

export type UpdateEvaluationPayload = z.infer<typeof updateEvaluationSchema>;
