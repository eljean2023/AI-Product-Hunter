import { z } from "zod";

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
