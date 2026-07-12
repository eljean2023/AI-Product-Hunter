export type SendBulkEmailErrorCode = "VALIDATION_ERROR" | "NO_VALID_RECIPIENTS" | "DAILY_LIMIT_REACHED" | "SEND_FAILED";

export interface SendBulkEmailState {
  status: "idle" | "error" | "success";
  errorCode?: SendBulkEmailErrorCode;
  sent?: number;
  failed?: number;
}

export const INITIAL_SEND_BULK_EMAIL_STATE: SendBulkEmailState = { status: "idle" };

// Not tied to useActionState (called directly from a button click, not a <form action>), but
// follows the same stable-error-code pattern as SendBulkEmailState so the UI string lives in
// the dictionary instead of being hardcoded server-side.
export type GenerateEmailDraftErrorCode = "AI_GENERATION_UNAVAILABLE";
