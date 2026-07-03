export interface AddLeadNoteState {
  status: "idle" | "error" | "success";
  errorMessage?: string;
}

export const INITIAL_ADD_NOTE_STATE: AddLeadNoteState = { status: "idle" };
