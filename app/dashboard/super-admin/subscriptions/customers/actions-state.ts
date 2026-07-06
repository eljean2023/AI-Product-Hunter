export interface CustomerActionState {
  status: "idle" | "success" | "error";
  errorMessage?: string;
}

export const INITIAL_CUSTOMER_ACTION_STATE: CustomerActionState = { status: "idle" };
