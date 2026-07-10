import type { EmailSenderLanguage } from "./email-sender.schemas";

export interface GenerateEmailInput {
  subject: string;
  language: EmailSenderLanguage;
}

// Placeholder for a future AI-drafted marketing email (Dashboard > Marketing > Email Sender >
// "Generate with AI"). Deliberately throws instead of faking a draft — callers must catch this
// and tell the user the feature isn't available yet rather than silently inserting placeholder
// copy into a real outbound email. Swap the body for a real model call when this ships.
export async function generateEmailWithAI(_input: GenerateEmailInput): Promise<string> {
  throw new Error("AI email generation is not implemented yet.");
}
