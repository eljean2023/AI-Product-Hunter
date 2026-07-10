import { z } from "zod";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const EMAIL_SENDER_LANGUAGES = ["en", "es"] as const;
export type EmailSenderLanguage = (typeof EMAIL_SENDER_LANGUAGES)[number];

export const bulkEmailSchema = z.object({
  subject: z.string().trim().min(1, "Subject is required.").max(200, "Subject is too long."),
  language: z.enum(EMAIL_SENDER_LANGUAGES),
  message: z.string().trim().min(1, "Message is required.").max(5000, "Message is too long."),
});

export type BulkEmailPayload = z.infer<typeof bulkEmailSchema>;

export interface ParsedRecipients {
  valid: string[];
  invalid: string[];
}

// Recipients textarea accepts one email per line and/or comma-separated values — split on
// both, dedupe case-insensitively, and separate valid from invalid so the UI can show
// "Valid emails: X / Invalid emails: X" live without a round trip to the server. Pure
// function (no server-only imports) so it's safe to call from the client form component too.
export function parseRecipients(raw: string): ParsedRecipients {
  const tokens = raw
    .split(/[\n,]/)
    .map((token) => token.trim())
    .filter((token) => token.length > 0);

  const seen = new Set<string>();
  const valid: string[] = [];
  const invalid: string[] = [];

  for (const token of tokens) {
    const normalized = token.toLowerCase();
    if (seen.has(normalized)) continue;
    seen.add(normalized);
    if (EMAIL_REGEX.test(token)) {
      valid.push(token);
    } else {
      invalid.push(token);
    }
  }

  return { valid, invalid };
}
