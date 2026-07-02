"use client";

import { useState } from "react";
import {
  Bot,
  Calendar,
  CheckCircle2,
  Gauge,
  Loader2,
  Send,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import type { Locale, LanguageDictionary } from "../../../utils/languages";
import { HotLeadBadge } from "../../../components/ui/hot-lead-badge";
import { HOT_LEAD_SCORE_THRESHOLD } from "../../../lib/leads/constants";

type SubmissionState = "idle" | "loading" | "success" | "error";

interface LeadApiResult {
  leadScore: number;
  status: "PENDIENTE" | "CALIFICADO" | "CITA_AGENDADA";
  scheduledDate: string | null;
  intentAnalysis: string;
}

interface FormState {
  name: string;
  email: string;
  phone: string;
  nicho: string;
  companyName: string;
  message: string;
}

const NICHE_OPTIONS: { value: string; labelKey: "clinic" | "realEstate" | "insurance" | "lawFirm" | "autoDealership" }[] = [
  { value: "Clinica", labelKey: "clinic" },
  { value: "BienesRaices", labelKey: "realEstate" },
  { value: "Seguros", labelKey: "insurance" },
  { value: "Abogados", labelKey: "lawFirm" },
  { value: "Autos", labelKey: "autoDealership" },
];

const INITIAL_FORM_STATE: FormState = {
  name: "",
  email: "",
  phone: "",
  nicho: NICHE_OPTIONS[0].value,
  companyName: "",
  message: "",
};

const TELEMETRY_STEP_DELAY_MS = 450;

export function LeadIntakeSection({ locale, dict }: { locale: Locale; dict: LanguageDictionary }) {
  const [formData, setFormData] = useState<FormState>(INITIAL_FORM_STATE);
  const [submissionState, setSubmissionState] = useState<SubmissionState>("idle");
  const [telemetryLog, setTelemetryLog] = useState<string[]>([]);
  const [result, setResult] = useState<LeadApiResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const statusLabel: Record<LeadApiResult["status"], string> = {
    PENDIENTE: dict.status.pending,
    CALIFICADO: dict.status.qualified,
    CITA_AGENDADA: dict.status.appointmentScheduled,
  };

  function updateField<K extends keyof FormState>(field: K, value: FormState[K]) {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSubmissionState("loading");
    setResult(null);
    setErrorMessage(null);
    setTelemetryLog([]);

    const pipelineSteps = [
      dict.status.logAnalyzing,
      dict.status.logScored,
      dict.status.logSchedulingAttempt,
    ];

    for (const step of pipelineSteps) {
      await new Promise((resolve) => setTimeout(resolve, TELEMETRY_STEP_DELAY_MS));
      setTelemetryLog((prev) => [...prev, step]);
    }

    try {
      const response = await fetch("/api/v1/sales/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.error ?? dict.status.logSyncError);
      }

      await new Promise((resolve) => setTimeout(resolve, TELEMETRY_STEP_DELAY_MS));
      setTelemetryLog((prev) => [
        ...prev,
        json.lead.status === "CITA_AGENDADA" ? dict.status.logAppointmentConfirmed : dict.status.logSyncSuccess,
      ]);

      setResult({
        leadScore: json.lead.leadScore,
        status: json.lead.status,
        scheduledDate: json.lead.scheduledDate,
        intentAnalysis: json.lead.intentAnalysis,
      });
      setSubmissionState("success");
      setFormData(INITIAL_FORM_STATE);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : dict.status.logSyncError);
      setSubmissionState("error");
    }
  }

  return (
    <section id="demo" className="mx-auto max-w-6xl px-6 py-20">
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.form.title}</h2>
        <p className="mt-3 text-slate-600 dark:text-slate-400">{dict.form.subtitle}</p>
      </div>

      <div className="lg:grid lg:grid-cols-2 lg:gap-8">
        {/* Left column: intake form */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/40">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                {dict.form.nameLabel}
              </label>
              <input
                id="name"
                type="text"
                required
                value={formData.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder={dict.form.namePlaceholder}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder-slate-500"
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                {dict.form.emailLabel}
              </label>
              <input
                id="email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => updateField("email", e.target.value)}
                placeholder={dict.form.emailPlaceholder}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder-slate-500"
              />
            </div>

            <div>
              <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                {dict.form.phoneLabel}
              </label>
              <input
                id="phone"
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                placeholder={dict.form.phonePlaceholder}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder-slate-500"
              />
            </div>

            <div>
              <label htmlFor="nicho" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                {dict.form.nicheLabel}
              </label>
              <select
                id="nicho"
                required
                value={formData.nicho}
                onChange={(e) => updateField("nicho", e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100"
              >
                {NICHE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {dict.form.nicheOptions[option.labelKey]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="companyName" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                {dict.form.companyNameLabel}
              </label>
              <input
                id="companyName"
                type="text"
                value={formData.companyName}
                onChange={(e) => updateField("companyName", e.target.value)}
                placeholder={dict.form.companyNamePlaceholder}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder-slate-500"
              />
            </div>

            <div>
              <label htmlFor="message" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                {dict.form.messageLabel}
              </label>
              <textarea
                id="message"
                required
                rows={4}
                value={formData.message}
                onChange={(e) => updateField("message", e.target.value)}
                placeholder={dict.form.messagePlaceholder}
                className="w-full resize-none rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30"
              />
            </div>

            <button
              type="submit"
              disabled={submissionState === "loading"}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-emerald-700 transition-colors duration-200 hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:text-emerald-300"
            >
              {submissionState === "loading" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {dict.form.submitButtonLoading}
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  {dict.form.submitButton}
                </>
              )}
            </button>
          </form>
        </section>

        {/* Right column: sticky telemetry dashboard */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/40 lg:sticky lg:top-24 lg:mt-0 lg:self-start">
          <div className="mb-4 flex items-center gap-2">
            <Bot className="h-5 w-5 text-emerald-400" />
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">{dict.dashboard.telemetryTitle}</h2>
          </div>

          {submissionState === "idle" && (
            <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-300 py-16 text-center dark:border-slate-800">
              <Sparkles className="h-8 w-8 text-slate-400 dark:text-slate-600" />
              <p className="max-w-xs text-sm text-slate-500">{dict.dashboard.idleMessage}</p>
            </div>
          )}

          {submissionState === "loading" && (
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-3 py-6">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
              </div>
              <ul className="space-y-2">
                {telemetryLog.map((line, index) => (
                  <li
                    key={`${index}-${line}`}
                    className="animate-fade-in-up flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-300"
                  >
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {submissionState === "error" && (
            <div className="animate-fade-in-up flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-700 dark:text-red-300">
              <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {submissionState === "success" && result && (
            <div className="animate-fade-in-up space-y-5">
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <span className="text-sm font-medium">{dict.dashboard.appointmentConfirmedTitle}</span>
              </div>

              <div className="flex items-center gap-6 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950/50">
                <LeadScoreGauge score={result.leadScore} />
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-500">{dict.dashboard.leadScoreLabel}</p>
                  <p className="text-3xl font-semibold text-slate-900 dark:text-slate-50">{result.leadScore}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <span className="inline-block rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                      {statusLabel[result.status]}
                    </span>
                    {result.leadScore >= HOT_LEAD_SCORE_THRESHOLD && <HotLeadBadge label={dict.common.hotLeadLabel} />}
                  </div>
                </div>
              </div>

              {result.scheduledDate && (
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                  <Calendar className="h-5 w-5 shrink-0 text-emerald-400" />
                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-500">{dict.dashboard.nextAvailableSlot}</p>
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {new Date(result.scheduledDate).toLocaleString(locale === "es" ? "es-ES" : "en-US", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                <p className="mb-1 text-xs uppercase tracking-wide text-slate-500">{dict.dashboard.intentAnalysisTitle}</p>
                <p className="text-sm text-slate-700 dark:text-slate-300">{result.intentAnalysis}</p>
              </div>
            </div>
          )}
        </section>
      </div>
    </section>
  );
}

function LeadScoreGauge({ score }: { score: number }) {
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, score));
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
      <svg className="h-20 w-20 -rotate-90" viewBox="0 0 72 72">
        <circle
          cx="36"
          cy="36"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          className="text-slate-200 dark:text-slate-800"
        />
        <circle
          cx="36"
          cy="36"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="text-emerald-400 transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <Gauge className="absolute h-5 w-5 text-emerald-400" />
    </div>
  );
}
