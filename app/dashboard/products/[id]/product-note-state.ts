export interface AddProductNoteState {
  status: "idle" | "error" | "success";
  errorMessage?: string;
}

export const INITIAL_ADD_NOTE_STATE: AddProductNoteState = { status: "idle" };
