export interface ManageSubscriptionActionState {
  status: "idle" | "success" | "error";
  simulated: boolean;
  errorMessage?: string;
}

export const INITIAL_MANAGE_SUBSCRIPTION_STATE: ManageSubscriptionActionState = { status: "idle", simulated: false };
