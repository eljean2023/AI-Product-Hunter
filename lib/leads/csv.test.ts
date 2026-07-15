// Standalone assertion script (no test runner in this project) — run with `npx tsx lib/leads/csv.test.ts`.
import assert from "node:assert/strict";
import { guessColumnMapping, parseCsv } from "./csv";

// Regression test: "companyName" (camelCase) previously mapped to "ignore" because the
// aliases were only compared against lowercased headers, not against camelCase/snake_case
// variants, so imported leads ended up with an empty Company field.
{
  const { headers } = parseCsv("Name,Email,companyName\nJane Doe,jane@example.com,Acme Inc\n");
  const mapping = guessColumnMapping(headers);

  assert.equal(mapping["Name"], "fullName");
  assert.equal(mapping["Email"], "email");
  assert.equal(mapping["companyName"], "companyName");
}

// Other common Company aliases the requirements call out.
{
  const mapping = guessColumnMapping(["company", "company_name", "organization", "business"]);
  assert.equal(mapping["company"], "companyName");
  assert.equal(mapping["company_name"], "companyName");
  assert.equal(mapping["organization"], "companyName");
  assert.equal(mapping["business"], "companyName");
}

// Aliases for the other commonly-imported fields.
{
  const mapping = guessColumnMapping([
    "Full Name",
    "E-Mail",
    "Phone Number",
    "Notes",
    "Niche",
  ]);
  assert.equal(mapping["Full Name"], "fullName");
  assert.equal(mapping["E-Mail"], "email");
  assert.equal(mapping["Phone Number"], "phone");
  assert.equal(mapping["Notes"], "message");
  assert.equal(mapping["Niche"], "nicho");
}

console.log("csv.test.ts: all assertions passed");
