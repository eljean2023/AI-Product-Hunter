export type AuthErrorCode =
  | "VALIDATION_ERROR"
  | "EMAIL_TAKEN"
  | "INVALID_CREDENTIALS"
  | "INVALID_TOKEN"
  | "SEAT_LIMIT_REACHED"
  | "RATE_LIMITED"
  | "GENERIC_ERROR";

// Populated only by registerAction so register-form.tsx can render a message next to each
// invalid field instead of one generic banner. Keyed by form field name; values are the
// stable message codes from lib/validation/auth.schemas.ts, not display text.
export type AuthFieldErrors = Record<string, string[]>;

export interface AuthActionState {
  status: "idle" | "error" | "success";
  errorCode?: AuthErrorCode;
  fieldErrors?: AuthFieldErrors;
  // Non-sensitive fields echoed back so the register form can restore them after a failed
  // submission. Password fields are deliberately excluded — they're never sent back over
  // the wire, they simply stay put in the uncontrolled input the user already typed into.
  values?: Record<string, string>;
}

export const INITIAL_AUTH_ACTION_STATE: AuthActionState = { status: "idle" };
