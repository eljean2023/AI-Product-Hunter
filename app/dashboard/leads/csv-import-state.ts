export interface CsvImportRowError {
  row: number;
  reason: string;
}

export interface CsvImportSummary {
  total: number;
  imported: number;
  duplicates: number;
  skipped: number;
  failed: number;
  errors: CsvImportRowError[];
}

export interface CsvImportState {
  status: "idle" | "error" | "success";
  errorMessage?: string;
  summary?: CsvImportSummary;
}

export const INITIAL_CSV_IMPORT_STATE: CsvImportState = { status: "idle" };
