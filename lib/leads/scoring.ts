import { LeadStatus } from "../../generated/prisma/client";
import { HOT_LEAD_SCORE_THRESHOLD, QUALIFIED_THRESHOLD, APPOINTMENT_THRESHOLD } from "./constants";

export { HOT_LEAD_SCORE_THRESHOLD, QUALIFIED_THRESHOLD, APPOINTMENT_THRESHOLD };

// Base weight per high-value niche, mirrors the intake form's niche selector values.
const NICHE_BASE_SCORE: Record<string, number> = {
  Clinica: 60,
  BienesRaices: 70,
  Seguros: 55,
  Abogados: 75,
  Autos: 65,
};

const INTENT_KEYWORDS = [
  "urgent",
  "asap",
  "budget",
  "ready",
  "buy",
  "interested",
  "today",
  "quote",
];

export type ClientIntentCode =
  | "READY_TO_BUY"
  | "PRICE_EVALUATION"
  | "EARLY_RESEARCH"
  | "GENERAL_INQUIRY";

export type RecommendedActionCode =
  | "CONFIRM_APPOINTMENT"
  | "SCHEDULE_FOLLOWUP"
  | "NURTURE_SEQUENCE";

const READY_TO_BUY_KEYWORDS = new Set(["urgent", "asap", "ready", "buy", "today"]);
const PRICE_EVALUATION_KEYWORDS = new Set(["budget", "quote"]);

export function calculateLeadScore(
  nicho: string,
  message: string,
): { score: number; matchedKeywords: string[] } {
  const baseScore = NICHE_BASE_SCORE[nicho] ?? 40;
  const normalizedMessage = message.toLowerCase();
  const matchedKeywords = INTENT_KEYWORDS.filter((keyword) => normalizedMessage.includes(keyword));
  const keywordBonus = matchedKeywords.length * 5;

  const score = Math.min(100, Math.max(0, baseScore + keywordBonus));
  return { score, matchedKeywords };
}

export function deriveLeadStatus(score: number): LeadStatus {
  if (score >= APPOINTMENT_THRESHOLD) return LeadStatus.CITA_AGENDADA;
  if (score >= QUALIFIED_THRESHOLD) return LeadStatus.CALIFICADO;
  return LeadStatus.PENDIENTE;
}

export function buildIntentAnalysis(nicho: string, score: number, matchedKeywords: string[]): string {
  return `Niche "${nicho}" base weight applied. Detected ${matchedKeywords.length} buying-intent signal(s)${
    matchedKeywords.length > 0 ? ` (${matchedKeywords.join(", ")})` : ""
  }. Composite score: ${score}/100.`;
}

export interface AiAnalysis {
  clientIntent: ClientIntentCode;
  recommendedAction: RecommendedActionCode;
  confidenceScore: number;
}

// Deterministic, rule-based "AI" analysis derived from matched keyword categories
// and the composite score. clientIntent/recommendedAction are stable codes (not
// pre-rendered sentences) so they can be translated at render time regardless of
// which locale a dashboard user is in later.
export function deriveAiAnalysis(status: LeadStatus, matchedKeywords: string[]): AiAnalysis {
  const hasReadyToBuySignal = matchedKeywords.some((keyword) => READY_TO_BUY_KEYWORDS.has(keyword));
  const hasPriceEvaluationSignal = matchedKeywords.some((keyword) => PRICE_EVALUATION_KEYWORDS.has(keyword));

  let clientIntent: ClientIntentCode;
  if (hasReadyToBuySignal) {
    clientIntent = "READY_TO_BUY";
  } else if (hasPriceEvaluationSignal) {
    clientIntent = "PRICE_EVALUATION";
  } else if (matchedKeywords.length > 0) {
    clientIntent = "EARLY_RESEARCH";
  } else {
    clientIntent = "GENERAL_INQUIRY";
  }

  let recommendedAction: RecommendedActionCode;
  if (status === LeadStatus.CITA_AGENDADA) {
    recommendedAction = "CONFIRM_APPOINTMENT";
  } else if (status === LeadStatus.CALIFICADO) {
    recommendedAction = "SCHEDULE_FOLLOWUP";
  } else {
    recommendedAction = "NURTURE_SEQUENCE";
  }

  const confidenceScore = Math.min(1, 0.5 + matchedKeywords.length * 0.1);

  return { clientIntent, recommendedAction, confidenceScore };
}

// Mock scheduler: rolls forward to the next top-of-the-hour slot within business hours.
const BUSINESS_HOUR_START = 9;
const BUSINESS_HOUR_END = 17;

export function getNextAvailableHour(from: Date = new Date()): Date {
  const next = new Date(from);
  next.setMinutes(0, 0, 0);
  next.setHours(next.getHours() + 1);

  const isWeekend = next.getDay() === 0 || next.getDay() === 6;
  const isAfterHours = next.getHours() >= BUSINESS_HOUR_END || next.getHours() < BUSINESS_HOUR_START;

  if (isWeekend || isAfterHours) {
    do {
      next.setDate(next.getDate() + 1);
    } while (next.getDay() === 0 || next.getDay() === 6);
    next.setHours(BUSINESS_HOUR_START, 0, 0, 0);
  }

  return next;
}
