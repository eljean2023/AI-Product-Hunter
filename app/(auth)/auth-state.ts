export type AuthErrorCode =
  | "VALIDATION_ERROR"
  | "EMAIL_TAKEN"
  | "INVALID_CREDENTIALS"
  | "INVALID_TOKEN"
  | "GENERIC_ERROR";

export interface AuthActionState {
  status: "idle" | "error" | "success";
  errorCode?: AuthErrorCode;
}

export const INITIAL_AUTH_ACTION_STATE: AuthActionState = { status: "idle" };
