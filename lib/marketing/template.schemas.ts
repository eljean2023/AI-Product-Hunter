import { z } from "zod";
import { EMAIL_SENDER_LANGUAGES } from "./email-sender.schemas";

export const TEMPLATE_CATEGORIES = [
  "AI_SALES_ASSISTANT",
  "SALES",
  "PROMOTION",
  "FOLLOW_UP",
  "WELCOME",
  "CUSTOM",
] as const;
export type TemplateCategoryValue = (typeof TEMPLATE_CATEGORIES)[number];

const templateFieldsSchema = {
  name: z.string().trim().min(1, "Name is required.").max(120, "Name is too long."),
  subject: z.string().trim().min(1, "Subject is required.").max(200, "Subject is too long."),
  message: z.string().trim().min(1, "Message is required.").max(5000, "Message is too long."),
  language: z.enum(EMAIL_SENDER_LANGUAGES),
  category: z.enum(TEMPLATE_CATEGORIES),
};

export const createTemplateSchema = z.object(templateFieldsSchema);
export type CreateTemplatePayload = z.infer<typeof createTemplateSchema>;

export const updateTemplateSchema = z.object({
  id: z.string().min(1),
  ...templateFieldsSchema,
});
export type UpdateTemplatePayload = z.infer<typeof updateTemplateSchema>;

export const saveAsTemplateSchema = z.object({
  name: templateFieldsSchema.name,
  category: templateFieldsSchema.category,
  language: templateFieldsSchema.language,
  subject: templateFieldsSchema.subject,
  message: templateFieldsSchema.message,
});
export type SaveAsTemplatePayload = z.infer<typeof saveAsTemplateSchema>;
