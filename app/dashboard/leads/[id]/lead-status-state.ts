export interface UpdateLeadStatusState {
  status: "idle" | "error" | "success";
  errorMessage?: string;
}

export const INITIAL_LEAD_STATUS_STATE: UpdateLeadStatusState = { status: "idle" };
