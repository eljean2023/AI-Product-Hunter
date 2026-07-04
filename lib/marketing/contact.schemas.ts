import { z } from "zod";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const contactSalesSchema = z.object({
  name: z.string().trim().min(1, "Field 'name' is required.").max(200),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Field 'email' is required.")
    .max(200)
    .regex(EMAIL_REGEX, "Field 'email' must be a valid email address."),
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

export type ContactSalesPayload = z.infer<typeof contactSalesSchema>;

export const bookDemoSchema = z.object({
  name: z.string().trim().min(1, "Field 'name' is required.").max(200),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Field 'email' is required.")
    .max(200)
    .regex(EMAIL_REGEX, "Field 'email' must be a valid email address."),
  companyName: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((value) => (value ? value : undefined)),
  phone: z.string().trim().min(1, "Field 'phone' is required.").max(50),
  preferredDate: z.string().trim().min(1, "Field 'preferredDate' is required.").max(50),
  preferredTime: z.string().trim().min(1, "Field 'preferredTime' is required.").max(50),
  message: z
    .string()
    .trim()
    .max(2000)
    .optional()
    .transform((value) => (value ? value : undefined)),
  // Honeypot: real users never see or fill this field (hidden off-screen in the form).
  // Any non-empty value here means a bot filled every input it could find.
  website: z.string().trim().max(200).optional().default(""),
});

export type BookDemoPayload = z.infer<typeof bookDemoSchema>;
