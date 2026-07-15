// Minimal RFC4180-ish CSV parser — no dependency exists in this project for CSV, and this is
// the only place that needs one. Handles quoted fields, embedded commas/newlines inside quotes,
// and doubled-quote escaping ("" -> "), which a naive `line.split(",")` cannot.
export function parseCsv(text: string): { headers: string[]; rows: string[][] } {
  const rows: string[][] = [];
  let field = "";
  let row: string[] = [];
  let inQuotes = false;

  // Normalize line endings so \r\n and \r don't produce phantom blank fields.
  const input = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  for (let i = 0; i < input.length; i += 1) {
    const char = input[i];

    if (inQuotes) {
      if (char === '"') {
        if (input[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
      continue;
    }

    if (char === ",") {
      row.push(field);
      field = "";
      continue;
    }

    if (char === "\n") {
      row.push(field);
      rows.push(row);
      field = "";
      row = [];
      continue;
    }

    field += char;
  }

  // Last field/row (files don't always end with a trailing newline).
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  const nonEmptyRows = rows.filter((r) => !(r.length === 1 && r[0].trim() === ""));
  const [headerRow, ...dataRows] = nonEmptyRows;

  return {
    headers: (headerRow ?? []).map((h) => h.trim()),
    rows: dataRows,
  };
}

// Target Lead fields a CSV column can be mapped to. "ignore" means the column is dropped.
export type CsvTargetField =
  | "firstName"
  | "lastName"
  | "fullName"
  | "email"
  | "phone"
  | "companyName"
  | "nicho"
  | "source"
  | "message"
  | "status"
  | "ignore";

const HEADER_ALIASES: Record<Exclude<CsvTargetField, "ignore" | "fullName">, string[]> = {
  firstName: ["first name", "firstname", "first"],
  lastName: ["last name", "lastname", "last"],
  email: ["email", "email address", "e-mail"],
  phone: ["phone", "phone number", "mobile", "telephone"],
  companyName: ["company", "company name", "organization", "business"],
  nicho: ["industry", "niche", "sector", "nicho"],
  source: ["source", "lead source"],
  message: ["notes", "message", "comments", "details"],
  status: ["status", "stage"],
};

const FULL_NAME_ALIASES = ["name", "full name", "fullname", "contact name"];

// Collapses spacing/casing variants (companyName, company_name, "Company Name") down to the
// same key so they compare equal against the space-separated aliases above.
function normalizeHeader(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");
}

const NORMALIZED_FULL_NAME_ALIASES = FULL_NAME_ALIASES.map(normalizeHeader);

const NORMALIZED_HEADER_ALIASES = Object.entries(HEADER_ALIASES).map(
  ([field, aliases]) => [field, aliases.map(normalizeHeader)] as const,
);

// Best-effort auto-mapping shown to the user before import so they only need to fix the
// columns we couldn't confidently guess, rather than mapping every column by hand.
export function guessColumnMapping(headers: string[]): Record<string, CsvTargetField> {
  const mapping: Record<string, CsvTargetField> = {};

  for (const header of headers) {
    const normalized = normalizeHeader(header);
    if (NORMALIZED_FULL_NAME_ALIASES.includes(normalized)) {
      mapping[header] = "fullName";
      continue;
    }

    const match = NORMALIZED_HEADER_ALIASES.find(([, aliases]) => aliases.includes(normalized));
    mapping[header] = match ? (match[0] as CsvTargetField) : "ignore";
  }

  return mapping;
}
