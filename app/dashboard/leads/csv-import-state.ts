export interface CsvImportRowError {
  row: number;
  reason: string;
}

export interface CsvImportSummary {
  total: number;
  succeeded: number;
  failed: number;
  skipped: number;
  errors: CsvImportRowError[];
}

export interface CsvImportState {
  status: "idle" | "error" | "success";
  errorMessage?: string;
  summary?: CsvImportSummary;
}

export const INITIAL_CSV_IMPORT_STATE: CsvImportState = { status: "idle" };
