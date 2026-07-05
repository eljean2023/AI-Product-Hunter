// Public ingestion (webhook deliveries, embed-form submissions) comes from senders we don't
// control — Zapier steps, a CRM's outgoing webhook, hand-written HTML — so field names vary.
// This maps common aliases onto the shape leadIntakeSchema expects, before validation.
function firstString(record: Record<string, unknown>, keys: string[]): string | undefined {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim().length > 0) return value;
    if (typeof value === "number") return String(value);
  }
  return undefined;
}

export function normalizeExternalLeadPayload(raw: unknown): Record<string, unknown> {
  if (typeof raw !== "object" || raw === null) return {};

  // Case-insensitive lookup: external senders don't reliably match our exact casing.
  const record: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    record[key.toLowerCase().trim()] = value;
  }

  const firstName = firstString(record, ["first_name", "firstname", "first name"]);
  const lastName = firstString(record, ["last_name", "lastname", "last name"]);
  const fullName = firstString(record, ["name", "full_name", "fullname", "full name"]);
  const name = fullName ?? [firstName, lastName].filter(Boolean).join(" ").trim();

  return {
    name: name || undefined,
    email: firstString(record, ["email", "email_address", "email address"]),
    phone: firstString(record, ["phone", "phone_number", "phone number", "mobile", "telephone"]),
    nicho: firstString(record, ["nicho", "industry", "niche", "sector"]) ?? "Other",
    companyName: firstString(record, ["companyname", "company_name", "company name", "company", "organization"]),
    message: firstString(record, ["message", "notes", "comments", "details"]) ?? "",
  };
}
