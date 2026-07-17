import { CircleCheck, CircleAlert, Award } from "lucide-react";
import type { LanguageDictionary } from "../../utils/languages";
import { decodeMarketAnalysis } from "../../lib/products/analysis-format";
import type { ProductRecommendationCode } from "../../lib/products/scoring";
import { cn } from "../../lib/cn";

// Renders the scoring engine's explanation for a seller. `marketAnalysis` is decoded from the
// structured payload written by lib/products/scoring.ts's buildMarketAnalysis (signal category/
// weight/detail + combo bonuses), then translated at render time via `dict` for the section
// titles — the signal `detail` text itself is stored pre-rendered (English) rather than a
// stable code, a deliberate simplification vs. the old fork's fully-translated signal labels.
export function OpportunityExplanation({
  marketAnalysis,
  productRecommendation,
  dict,
  bordered = true,
}: {
  marketAnalysis: string | null | undefined;
  productRecommendation: string | null | undefined;
  dict: LanguageDictionary;
  bordered?: boolean;
}) {
  if (!marketAnalysis) return null;

  const structured = decodeMarketAnalysis(marketAnalysis);
  const t = dict.productDetail.aiExplanation;

  if (!structured) {
    return (
      <p
        className={cn(
          "text-xs text-slate-600 dark:text-slate-400",
          bordered && "mt-3 border-t border-slate-200 pt-3 dark:border-slate-800",
        )}
      >
        {marketAnalysis}
      </p>
    );
  }

  const recommendation = (productRecommendation ?? "PROCEED_WITH_CAUTION") as ProductRecommendationCode;
  const sectionTitle =
    recommendation === "STRONG_OPPORTUNITY"
      ? t.strongTitle
      : recommendation === "WORTH_TESTING"
        ? t.worthTestingTitle
        : recommendation === "HIGH_RISK"
          ? t.riskTitle
          : t.cautionTitle;
  const titleColorClass =
    recommendation === "STRONG_OPPORTUNITY"
      ? "text-emerald-700 dark:text-emerald-300"
      : recommendation === "WORTH_TESTING"
        ? "text-sky-700 dark:text-sky-300"
        : recommendation === "HIGH_RISK"
          ? "text-red-700 dark:text-red-300"
          : "text-amber-700 dark:text-amber-300";

  const confidenceLevel =
    structured.confidenceScore >= 0.8 ? "high" : structured.confidenceScore >= 0.55 ? "medium" : "low";

  const positiveSignals = structured.signals.filter((signal) => signal.weight > 0);
  const negativeSignals = structured.signals.filter((signal) => signal.weight <= 0);
  const hasAnySignals = structured.signals.length > 0;

  return (
    <div className={cn("space-y-3 text-xs", bordered && "mt-3 border-t border-slate-200 pt-3 dark:border-slate-800")}>
      <p className={cn("text-sm font-semibold", titleColorClass)}>{sectionTitle}</p>

      {!hasAnySignals && <p className="text-slate-600 dark:text-slate-400">{t.noSignalsDetected}</p>}

      {positiveSignals.length > 0 && (
        <div>
          <p className="mb-1 font-medium uppercase tracking-wide text-slate-500">{t.factorsTitle}</p>
          <ul className="space-y-1">
            {positiveSignals.map((signal, index) => (
              <li key={`${signal.category}-${index}`} className="flex items-start gap-1.5 text-slate-700 dark:text-slate-300">
                <CircleCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                <span>
                  {signal.detail} <span className="text-slate-400 dark:text-slate-500">({signal.weight > 0 ? "+" : ""}{signal.weight})</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {structured.comboBonuses.length > 0 && (
        <div>
          <p className="mb-1 font-medium uppercase tracking-wide text-slate-500">{t.comboHighlightsTitle}</p>
          <ul className="space-y-1">
            {structured.comboBonuses.map((combo) => (
              <li key={combo.id} className="flex items-start gap-1.5 text-slate-700 dark:text-slate-300">
                <Award className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-500" />
                <span>
                  {combo.id.replace(/_/g, " ")} <span className="text-slate-400 dark:text-slate-500">({combo.bonus > 0 ? "+" : ""}{combo.bonus})</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {negativeSignals.length > 0 && (
        <div>
          <ul className="space-y-1">
            {negativeSignals.map((signal, index) => (
              <li key={`${signal.category}-${index}`} className="flex items-start gap-1.5 text-slate-700 dark:text-slate-300">
                <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                <span>
                  {signal.detail} <span className="text-slate-400 dark:text-slate-500">({signal.weight})</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="text-slate-400 dark:text-slate-500">
        {dict.productDetail.confidenceLabel}: {t.confidenceLevels[confidenceLevel]} ({Math.round(structured.confidenceScore * 100)}%)
      </p>
    </div>
  );
}
