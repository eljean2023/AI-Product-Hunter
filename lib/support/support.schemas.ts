import { z } from "zod";

export const submitSupportRequestSchema = z.object({
  subject: z.string().trim().min(1, "subject_required").max(200),
  message: z.string().trim().min(1, "message_required").max(5000),
});

export type SubmitSupportRequestPayload = z.infer<typeof submitSupportRequestSchema>;
