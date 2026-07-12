export interface UpdateSalesWorkflowState {
  status: "idle" | "error" | "success";
  errorMessage?: string;
}

export const INITIAL_SALES_WORKFLOW_STATE: UpdateSalesWorkflowState = { status: "idle" };
