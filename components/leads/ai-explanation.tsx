import { CircleCheck, CircleAlert, Zap, Award } from "lucide-react";
import type { LanguageDictionary } from "../../utils/languages";
import { decodeIntentAnalysis } from "../../lib/leads/intent-analysis-format";
import { QUALIFIED_THRESHOLD, APPOINTMENT_THRESHOLD } from "../../lib/leads/constants";
import { cn } from "../../lib/cn";

// Renders the AI's scoring explanation for a salesperson. `intentAnalysis` is decoded from the
// structured payload written by lib/leads/scoring.ts's buildIntentAnalysis (stable signal
// category codes + phrases), then translated at render time via `dict` — never fabricated, and
// only sections with actually-detected data are shown. Leads created before this structured
// format existed carry a plain-English string in the same field; those fall back to the
// original flat paragraph rendering so nothing regresses for historical data.
export function AiExplanation({
  intentAnalysis,
  leadScore,
  dict,
  bordered = true,
}: {
  intentAnalysis: string | null | undefined;
  leadScore: number;
  dict: LanguageDictionary;
  // Set false when the caller already wraps this in its own titled card (no need for a second
  // top border/heading rule on top of the card's own).
  bordered?: boolean;
}) {
  if (!intentAnalysis) return null;

  const structured = decodeIntentAnalysis(intentAnalysis);
  const t = dict.leadDetail.aiExplanation;

  if (!structured) {
    // Legacy plain-text explanation from before this feature — render as-is.
    return (
      <p
        className={cn(
          "text-xs text-slate-600 dark:text-slate-400",
          bordered && "mt-3 border-t border-slate-200 pt-3 dark:border-slate-800",
        )}
      >
        {intentAnalysis}
      </p>
    );
  }

  const heat = leadScore >= APPOINTMENT_THRESHOLD ? "hot" : leadScore >= QUALIFIED_THRESHOLD ? "warm" : "cold";
  const heatTitle = heat === "hot" ? t.hotTitle : heat === "warm" ? t.warmTitle : t.coldTitle;
  const heatEmoji = heat === "hot" ? "🔥" : heat === "warm" ? "🌤️" : "🌱";
  const heatColorClass =
    heat === "hot"
      ? "text-amber-700 dark:text-amber-300"
      : heat === "warm"
        ? "text-sky-700 dark:text-sky-300"
        : "text-slate-600 dark:text-slate-400";

  const confidenceLevel =
    structured.confidenceScore >= 0.8 ? "high" : structured.confidenceScore >= 0.55 ? "medium" : "low";

  const hasAnySignals =
    structured.positiveSignals.length > 0 ||
    structured.negativeSignals.length > 0 ||
    structured.urgencyHits.length > 0;

  return (
    <div className={cn("space-y-3 text-xs", bordered && "mt-3 border-t border-slate-200 pt-3 dark:border-slate-800")}>
      <p className={cn("text-sm font-semibold", heatColorClass)}>
        {heatEmoji} {heatTitle}
      </p>

      {!hasAnySignals && <p className="text-slate-600 dark:text-slate-400">{t.noSignalsDetected}</p>}

      {structured.positiveSignals.length > 0 && (
        <div>
          <p className="mb-1 font-medium uppercase tracking-wide text-slate-500">{t.positiveSignalsTitle}</p>
          <ul className="space-y-1">
            {structured.positiveSignals.map((signal, index) => (
              <li key={`${signal.category}-${index}`} className="flex items-start gap-1.5 text-slate-700 dark:text-slate-300">
                <CircleCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                <span>
                  {t.signalCategoryLabels[signal.category] ?? signal.category}
                  <span className="text-slate-400 dark:text-slate-500">
                    {" "}
                    — {t.quotePrefix}: &ldquo;{signal.phrase}&rdquo;
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {structured.urgencyHits.length > 0 && (
        <div>
          <p className="mb-1 font-medium uppercase tracking-wide text-slate-500">{t.urgencySignalsTitle}</p>
          <ul className="space-y-1">
            {structured.urgencyHits.map((phrase, index) => (
              <li key={`${phrase}-${index}`} className="flex items-start gap-1.5 text-slate-700 dark:text-slate-300">
                <Zap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                <span>&ldquo;{phrase}&rdquo;</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {structured.comboBonuses.length > 0 && (
        <div>
          <p className="mb-1 font-medium uppercase tracking-wide text-slate-500">{t.comboBonusTitle}</p>
          <ul className="space-y-1">
            {structured.comboBonuses.map((combo) => (
              <li key={combo.id} className="flex items-start gap-1.5 text-slate-700 dark:text-slate-300">
                <Award className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-500" />
                <span>{t.comboBonusLabels[combo.id] ?? combo.id}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {structured.negativeSignals.length > 0 && (
        <div>
          <p className="mb-1 font-medium uppercase tracking-wide text-slate-500">{t.negativeSignalsTitle}</p>
          <ul className="space-y-1">
            {structured.negativeSignals.map((signal, index) => (
              <li key={`${signal.phrase}-${index}`} className="flex items-start gap-1.5 text-slate-700 dark:text-slate-300">
                <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                <span>
                  {t.quotePrefix}: &ldquo;{signal.phrase}&rdquo;
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="text-slate-400 dark:text-slate-500">
        {t.buyingStageTitle}: {dict.leadDetail.intentLabels[structured.stage ?? "GENERAL_INQUIRY"]}
        {" · "}
        {dict.leadDetail.confidenceLabel}: {t.confidenceLevels[confidenceLevel]} ({Math.round(structured.confidenceScore * 100)}%)
      </p>
    </div>
  );
}
