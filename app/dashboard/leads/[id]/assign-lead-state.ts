export interface AssignLeadState {
  status: "idle" | "error" | "success";
  errorMessage?: string;
}

export const INITIAL_ASSIGN_LEAD_STATE: AssignLeadState = { status: "idle" };
