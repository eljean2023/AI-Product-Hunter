export type TemplateFormErrorCode = "VALIDATION_ERROR" | "TEMPLATE_NOT_FOUND";

export interface TemplateFormState {
  status: "idle" | "error" | "success";
  errorCode?: TemplateFormErrorCode;
  templateId?: string;
}

export const INITIAL_TEMPLATE_FORM_STATE: TemplateFormState = { status: "idle" };
