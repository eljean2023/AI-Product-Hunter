// Parses the first sheet of an .xlsx workbook into the same { headers, rows } shape
// parseCsv() produces, so every downstream step (column mapping, preview, validation,
// dedup, scoring) stays CSV/Excel-agnostic. xlsx is dynamically imported so its bundle
// weight is only paid when a user actually picks an Excel file.
export async function parseExcelFile(file: File): Promise<{ headers: string[]; rows: string[][] }> {
  const XLSX = await import("xlsx");
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });

  const sheetName = workbook.SheetNames[0];
  if (!sheetName) return { headers: [], rows: [] };
  const sheet = workbook.Sheets[sheetName];

  // header: 1 -> array-of-arrays; raw: false -> cell values formatted as displayed strings
  // (dates, numbers) instead of raw numeric serials; defval fills blank cells instead of
  // omitting them, so every row keeps the same column count.
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, raw: false, defval: "" });

  const toRow = (row: unknown[]): string[] =>
    row.map((cell) => (cell === null || cell === undefined ? "" : String(cell).trim()));

  const nonEmptyRows = matrix.map(toRow).filter((row) => !(row.length === 0 || (row.length === 1 && row[0] === "")));

  const [headerRow, ...dataRows] = nonEmptyRows;

  return {
    headers: (headerRow ?? []).map((h) => h.trim()),
    rows: dataRows,
  };
}
