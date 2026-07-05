export interface AddLeadState {
  status: "idle" | "error" | "success";
  errorMessage?: string;
}

export const INITIAL_ADD_LEAD_STATE: AddLeadState = { status: "idle" };
