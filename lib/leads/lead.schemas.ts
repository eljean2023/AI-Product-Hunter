import { z } from "zod";
import { NEXT_ACTION_OPTIONS, SALES_STATUS_OPTIONS } from "./constants";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const leadIntakeSchema = z.object({
  name: z.string().trim().min(1, "Field 'name' is required.").max(200),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Field 'email' is required.")
    .max(200)
    .regex(EMAIL_REGEX, "Field 'email' must be a valid email address."),
  phone: z.string().trim().min(1, "Field 'phone' is required.").max(50),
  nicho: z.string().trim().min(1, "Field 'nicho' is required.").max(50),
  companyName: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((value) => (value ? value : undefined)),
  message: z.string().trim().min(1, "Field 'message' is required.").max(2000),
  // Honeypot: real users never see or fill this field (hidden off-screen in the form).
  // Any non-empty value here means a bot filled every input it could find.
  website: z.string().trim().max(200).optional().default(""),
});

export type LeadIntakePayload = z.infer<typeof leadIntakeSchema>;

export const addLeadNoteSchema = z.object({
  body: z.string().trim().min(1, "Note cannot be empty.").max(2000, "Note is too long."),
});

export type AddLeadNotePayload = z.infer<typeof addLeadNoteSchema>;

// Follow-up Assistant: the Sales Workflow card on the lead detail page. salesStatus is always
// present (the <select> always has a value); nextAction/followUpAt are optional — an empty
// string from an unselected <select>/cleared datetime-local input means "not set", not invalid.
export const updateSalesWorkflowSchema = z.object({
  salesStatus: z.enum(SALES_STATUS_OPTIONS),
  nextAction: z
    .string()
    .trim()
    .max(50)
    .optional()
    .transform((value) => (value ? value : undefined))
    .refine((value) => value === undefined || (NEXT_ACTION_OPTIONS as readonly string[]).includes(value), {
      message: "Invalid next action.",
    }),
  followUpAt: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? value : undefined))
    .refine((value) => value === undefined || !Number.isNaN(Date.parse(value)), {
      message: "Enter a valid follow-up date and time.",
    }),
});

export type UpdateSalesWorkflowPayload = z.infer<typeof updateSalesWorkflowSchema>;

// Public webhook/embed-form intake — same shape as leadIntakeSchema minus the honeypot, which
// only makes sense for the wide-open anonymous marketing widget. These callers already
// authenticate via an unguessable per-company token, so a "website" field in their payload is
// just data (e.g. the lead's own company site), not a bot signal.
export const externalLeadPayloadSchema = z.object({
  name: z.string().trim().min(1, "Field 'name' is required.").max(200),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Field 'email' is required.")
    .max(200)
    .regex(EMAIL_REGEX, "Field 'email' must be a valid email address."),
  phone: z.string().trim().min(1, "Field 'phone' is required.").max(50),
  nicho: z.string().trim().min(1).max(50).default("Other"),
  companyName: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((value) => (value ? value : undefined)),
  message: z.string().trim().max(2000).optional().default(""),
});

export type ExternalLeadPayload = z.infer<typeof externalLeadPayloadSchema>;

// Manual "+ Add Lead" form on the Leads page — separate first/last name fields (concatenated
// into Lead.name before persisting) plus an explicit Status the rep can set directly.
export const manualLeadSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required.").max(100),
  lastName: z.string().trim().min(1, "Last name is required.").max(100),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Email is required.")
    .max(200)
    .regex(EMAIL_REGEX, "Enter a valid email address."),
  phone: z.string().trim().min(1, "Phone is required.").max(50),
  companyName: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((value) => (value ? value : undefined)),
  nicho: z.string().trim().min(1, "Industry is required.").max(50),
  source: z.string().trim().max(100).optional().transform((value) => (value ? value : undefined)),
  message: z.string().trim().max(2000).optional().default(""),
  status: z.enum(["PENDIENTE", "CALIFICADO", "CITA_AGENDADA"]),
});

export type ManualLeadPayload = z.infer<typeof manualLeadSchema>;

// One row of a CSV import — deliberately more tolerant than manualLeadSchema (status/source are
// optional, since not every export a customer uploads will have those columns) so a handful of
// bad rows fail individually instead of rejecting the whole file.
export const csvLeadRowSchema = z
  .object({
    firstName: z.string().trim().max(100).optional().default(""),
    lastName: z.string().trim().max(100).optional().default(""),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .min(1, "Email is required.")
      .max(200)
      .regex(EMAIL_REGEX, "Not a valid email address."),
    phone: z.string().trim().min(1, "Phone is required.").max(50),
    companyName: z.string().trim().max(200).optional().transform((value) => (value ? value : undefined)),
    nicho: z.string().trim().max(50).optional().transform((value) => (value ? value : "Other")),
    source: z.string().trim().max(100).optional().transform((value) => (value ? value : undefined)),
    message: z.string().trim().max(2000).optional().default(""),
    status: z.enum(["PENDIENTE", "CALIFICADO", "CITA_AGENDADA"]).optional(),
  })
  .refine((row) => row.firstName.length > 0 || row.lastName.length > 0, {
    message: "At least a first or last name is required.",
    path: ["firstName"],
  });

export type CsvLeadRowPayload = z.infer<typeof csvLeadRowSchema>;
