"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Upload, X } from "lucide-react";
import { importLeadsCsvAction } from "../actions";
import { INITIAL_CSV_IMPORT_STATE } from "../csv-import-state";
import { parseCsv, guessColumnMapping, type CsvTargetField } from "../../../../lib/leads/csv";
import { parseExcelFile } from "../../../../lib/leads/excel";
import type { LanguageDictionary } from "../../../../utils/languages";
import { useToast } from "../../../../components/toast/toast-provider";
import { LockedFeatureModal } from "../../_components/locked-feature-modal";

type Step = "upload" | "preview" | "summary";

const PREVIEW_ROW_COUNT = 5;

interface BuiltRow {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  companyName?: string;
  nicho?: string;
  source?: string;
  message?: string;
  status?: string;
}

function splitFullName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length <= 1) return { firstName: parts[0] ?? "", lastName: "" };
  return { firstName: parts.slice(0, -1).join(" "), lastName: parts[parts.length - 1] };
}

// CSV exports usually spell out a human-friendly status ("Qualified", "Appointment
// Scheduled") rather than our internal enum codes — normalize common variants so those rows
// validate instead of failing on a strict enum mismatch.
const STATUS_ALIASES: Record<string, string> = {
  pending: "PENDIENTE",
  new: "PENDIENTE",
  qualified: "CALIFICADO",
  "appointment scheduled": "CITA_AGENDADA",
  scheduled: "CITA_AGENDADA",
  appointment: "CITA_AGENDADA",
};

function normalizeStatus(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const upper = trimmed.toUpperCase();
  if (["PENDIENTE", "CALIFICADO", "CITA_AGENDADA"].includes(upper)) return upper;
  return STATUS_ALIASES[trimmed.toLowerCase()];
}

function hasNameColumn(mapping: Record<string, CsvTargetField>): boolean {
  const targets = Object.values(mapping);
  return targets.includes("fullName") || targets.includes("firstName") || targets.includes("lastName");
}

export function ImportCsvModal({ dict, locked }: { dict: LanguageDictionary; locked: boolean }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [lockedModalOpen, setLockedModalOpen] = useState(false);
  const [step, setStep] = useState<Step>("upload");
  const [fileError, setFileError] = useState<string | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<string[][]>([]);
  const [mapping, setMapping] = useState<Record<string, CsvTargetField>>({});
  const [isExcelFile, setIsExcelFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [state, formAction, isPending] = useActionState(importLeadsCsvAction, INITIAL_CSV_IMPORT_STATE);
  const { toast } = useToast();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (state.status === "success" && state.summary) {
      setStep("summary");
    } else if (state.status === "error") {
      toast({ title: "Import failed", description: state.errorMessage, variant: "error" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  function resetAndClose() {
    setOpen(false);
    setStep("upload");
    setHeaders([]);
    setRows([]);
    setMapping({});
    setIsExcelFile(false);
    setFileError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleTriggerClick() {
    if (locked) {
      setLockedModalOpen(true);
      return;
    }
    setOpen(true);
  }

  async function handleFileChange(file: File | undefined) {
    if (!file) return;
    const isExcel =
      /\.xlsx$/i.test(file.name) ||
      file.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    const isCsv = /\.csv$/i.test(file.name) || file.type === "text/csv";
    if (!isExcel && !isCsv) {
      setFileError(dict.csvImport.parseError);
      return;
    }
    try {
      const parsed = isExcel ? await parseExcelFile(file) : parseCsv(await file.text());
      if (parsed.headers.length === 0 || parsed.rows.length === 0) {
        setFileError(dict.csvImport.parseError);
        return;
      }
      const guessedMapping = guessColumnMapping(parsed.headers);
      if (!hasNameColumn(guessedMapping)) {
        setFileError(dict.csvImport.missingRequiredColumnError);
        return;
      }
      setHeaders(parsed.headers);
      setRows(parsed.rows);
      setMapping(guessedMapping);
      setIsExcelFile(isExcel);
      setFileError(null);
      setStep("preview");
    } catch {
      setFileError(dict.csvImport.parseError);
    }
  }

  function buildRows(): BuiltRow[] {
    const headerIndex = new Map(headers.map((h, i) => [h, i]));

    return rows.map((row) => {
      const built: BuiltRow = { firstName: "", lastName: "", email: "", phone: "" };
      for (const header of headers) {
        const target = mapping[header];
        if (!target || target === "ignore") continue;
        const value = row[headerIndex.get(header) ?? -1] ?? "";
        if (target === "fullName") {
          const { firstName, lastName } = splitFullName(value);
          built.firstName = firstName;
          built.lastName = lastName;
        } else if (target === "firstName" || target === "lastName") {
          built[target] = value;
        } else if (target === "status") {
          const normalized = normalizeStatus(value);
          if (normalized) built.status = normalized;
        } else {
          built[target as "email" | "phone" | "companyName" | "nicho" | "source" | "message"] = value;
        }
      }
      // No mapped Source column — label by the file type actually uploaded rather than
      // letting the server default to a hardcoded "CSV Import" string that would be wrong
      // for an .xlsx upload.
      if (!built.source) built.source = isExcelFile ? "Excel Import" : "CSV Import";
      return built;
    });
  }

  function handleImportSubmit(formData: FormData) {
    formData.set("rows", JSON.stringify(buildRows()));
    formAction(formData);
  }

  const previewRows = step === "preview" ? buildRows().slice(0, PREVIEW_ROW_COUNT) : [];

  return (
    <>
      <LockedFeatureModal open={lockedModalOpen} onClose={() => setLockedModalOpen(false)} />
      <button
        type="button"
        onClick={handleTriggerClick}
        className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:bg-slate-900"
      >
        <Upload className="h-4 w-4" />
        {dict.csvImport.button}
      </button>

      {open &&
        mounted &&
        createPortal(
          <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto p-4">
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={resetAndClose} />
            <div className="relative w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-emerald-500/10 dark:bg-slate-950">
              <button
                type="button"
                onClick={resetAndClose}
                aria-label="Close"
                className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>

              <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">{dict.csvImport.modalTitle}</p>

              {step === "upload" && (
                <div className="mt-6 flex flex-col items-center gap-3 rounded-xl border border-dashed border-slate-300 py-10 dark:border-slate-700">
                  <Upload className="h-6 w-6 text-slate-400" />
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    className="hidden"
                    onChange={(e) => handleFileChange(e.target.files?.[0])}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-600"
                  >
                    {dict.csvImport.chooseFileButton}
                  </button>
                  {fileError && <p className="max-w-sm text-center text-sm text-red-600 dark:text-red-400">{fileError}</p>}
                </div>
              )}

              {step === "preview" && (
                <div className="mt-4 space-y-4">
                  <div>
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{dict.csvImport.previewHeader}</p>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.csvImport.previewDescription}</p>
                  </div>
                  <div className="max-h-80 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
                        <tr>
                          <th className="px-3 py-2 font-medium">{dict.csvImport.fieldOptions.fullName}</th>
                          <th className="px-3 py-2 font-medium">{dict.csvImport.fieldOptions.email}</th>
                          <th className="px-3 py-2 font-medium">{dict.csvImport.fieldOptions.phone}</th>
                          <th className="px-3 py-2 font-medium">{dict.csvImport.fieldOptions.companyName}</th>
                          <th className="px-3 py-2 font-medium">{dict.csvImport.fieldOptions.message}</th>
                          <th className="px-3 py-2 font-medium">{dict.csvImport.fieldOptions.nicho}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-900">
                        {previewRows.map((row, i) => (
                          <tr key={i}>
                            <td className="truncate px-3 py-2 text-slate-800 dark:text-slate-200">
                              {`${row.firstName} ${row.lastName}`.trim()}
                            </td>
                            <td className="truncate px-3 py-2 text-slate-500">{row.email}</td>
                            <td className="truncate px-3 py-2 text-slate-500">{row.phone}</td>
                            <td className="truncate px-3 py-2 text-slate-500">{row.companyName ?? ""}</td>
                            <td className="truncate px-3 py-2 text-slate-500">{row.message ?? ""}</td>
                            <td className="truncate px-3 py-2 text-slate-500">{row.nicho ?? ""}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-xs text-slate-500">
                    {rows.length > PREVIEW_ROW_COUNT
                      ? `Showing ${PREVIEW_ROW_COUNT} of ${rows.length} rows.`
                      : `${rows.length} rows detected.`}
                  </p>

                  <form action={handleImportSubmit} className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setStep("upload")}
                      className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
                    >
                      {dict.csvImport.backButton}
                    </button>
                    <button
                      type="submit"
                      disabled={isPending}
                      className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isPending ? dict.csvImport.importButtonLoading : dict.csvImport.importButton}
                    </button>
                  </form>
                </div>
              )}

              {step === "summary" && state.summary && (
                <div className="mt-4 space-y-4">
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{dict.csvImport.summaryTitle}</p>
                  <p className="text-xs text-slate-500">
                    {state.summary.total} {dict.csvImport.summaryTotal.toLowerCase()}
                  </p>
                  <div className="grid grid-cols-4 gap-2 text-center text-sm">
                    <SummaryStat label={dict.csvImport.summarySucceeded} value={state.summary.imported} tone="success" />
                    <SummaryStat label={dict.csvImport.summaryDuplicates} value={state.summary.duplicates} tone="warning" />
                    <SummaryStat label={dict.csvImport.summarySkipped} value={state.summary.skipped} tone="warning" />
                    <SummaryStat label={dict.csvImport.summaryFailed} value={state.summary.failed} tone="error" />
                  </div>
                  {state.summary.errors.length > 0 && (
                    <div className="max-h-40 overflow-y-auto rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-800">
                      <p className="mb-2 font-medium text-slate-700 dark:text-slate-300">{dict.csvImport.summaryErrorsHeader}</p>
                      <ul className="space-y-1 text-slate-500">
                        {state.summary.errors.map((err, i) => (
                          <li key={i}>
                            Row {err.row}: {err.reason}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={resetAndClose}
                      className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-600"
                    >
                      {dict.csvImport.doneButton}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

function SummaryStat({ label, value, tone }: { label: string; value: number; tone?: "success" | "error" | "warning" }) {
  const toneClass =
    tone === "success"
      ? "text-emerald-600 dark:text-emerald-400"
      : tone === "error"
        ? "text-red-600 dark:text-red-400"
        : tone === "warning"
          ? "text-amber-600 dark:text-amber-400"
          : "text-slate-800 dark:text-slate-200";

  return (
    <div className="rounded-xl border border-slate-200 py-3 dark:border-slate-800">
      <p className={`text-lg font-semibold ${toneClass}`}>{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}
