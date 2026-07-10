export interface SendBulkEmailState {
  status: "idle" | "error" | "success";
  errorMessage?: string;
  sent?: number;
  failed?: number;
}

export const INITIAL_SEND_BULK_EMAIL_STATE: SendBulkEmailState = { status: "idle" };
