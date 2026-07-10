// Reserves the {{token}} syntax templates may eventually support (Marketing Center > Quick
// Outreach Templates), so a future substitution engine has one place to read supported keys from
// instead of a redesign. Not wired into rendering anywhere yet — subject/message stay plain text
// today (see preview-email-modal.tsx and sendBulkEmailAction, both just do a \n -> <br/> swap).
export interface TemplateVariable {
  key: string;
  token: string;
  label: string;
}

export const SUPPORTED_TEMPLATE_VARIABLES: TemplateVariable[] = [
  { key: "first_name", token: "{{first_name}}", label: "First name" },
  { key: "company", token: "{{company}}", label: "Company" },
  { key: "email", token: "{{email}}", label: "Email" },
  { key: "phone", token: "{{phone}}", label: "Phone" },
  { key: "website", token: "{{website}}", label: "Website" },
];
