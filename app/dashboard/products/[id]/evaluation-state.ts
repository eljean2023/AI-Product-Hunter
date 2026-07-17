export interface UpdateEvaluationState {
  status: "idle" | "error" | "success";
  errorMessage?: string;
}

export const INITIAL_EVALUATION_STATE: UpdateEvaluationState = { status: "idle" };
