export interface TemplateFormState {
  status: "idle" | "error" | "success";
  errorMessage?: string;
  templateId?: string;
}

export const INITIAL_TEMPLATE_FORM_STATE: TemplateFormState = { status: "idle" };
