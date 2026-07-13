export interface SupportRequestState {
  status: "idle" | "error" | "success";
  errorMessage?: string;
}

export const INITIAL_SUPPORT_REQUEST_STATE: SupportRequestState = { status: "idle" };
