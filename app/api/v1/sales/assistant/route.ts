import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../../lib/prisma";
import { LeadStatus } from "../../../../../generated/prisma/client";

interface AssistantPayload {
  name: string;
  email: string;
  phone: string;
  nicho: string;
  message: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

const QUALIFIED_THRESHOLD = 70;
const APPOINTMENT_THRESHOLD = 85;
const BUSINESS_HOUR_START = 9;
const BUSINESS_HOUR_END = 17;

function calculateLeadScore(nicho: string, message: string): { score: number; matchedKeywords: string[] } {
  const baseScore = NICHE_BASE_SCORE[nicho] ?? 40;
  const normalizedMessage = message.toLowerCase();
  const matchedKeywords = INTENT_KEYWORDS.filter((keyword) => normalizedMessage.includes(keyword));
  const keywordBonus = matchedKeywords.length * 5;

  const score = Math.min(100, Math.max(0, baseScore + keywordBonus));
  return { score, matchedKeywords };
}

// Mock scheduler: rolls forward to the next top-of-the-hour slot within business hours.
function getNextAvailableHour(from: Date = new Date()): Date {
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

function validatePayload(body: unknown): { data?: AssistantPayload; error?: string } {
  if (typeof body !== "object" || body === null) {
    return { error: "Request body must be a JSON object." };
  }

  const { name, email, phone, nicho, message } = body as Record<string, unknown>;

  if (typeof name !== "string" || name.trim().length === 0) {
    return { error: "Field 'name' is required." };
  }
  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
    return { error: "Field 'email' must be a valid email address." };
  }
  if (typeof phone !== "string" || phone.trim().length === 0) {
    return { error: "Field 'phone' is required." };
  }
  if (typeof nicho !== "string" || nicho.trim().length === 0) {
    return { error: "Field 'nicho' is required." };
  }
  if (typeof message !== "string" || message.trim().length === 0) {
    return { error: "Field 'message' is required." };
  }

  return {
    data: {
      name: name.trim().slice(0, 200),
      email: email.trim().toLowerCase().slice(0, 200),
      phone: phone.trim().slice(0, 50),
      nicho: nicho.trim().slice(0, 50),
      message: message.trim().slice(0, 2000),
    },
  };
}

export async function POST(request: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const { data, error } = validatePayload(rawBody);
  if (!data) {
    return NextResponse.json({ error }, { status: 400 });
  }

  const { score, matchedKeywords } = calculateLeadScore(data.nicho, data.message);
  const isQualified = score >= QUALIFIED_THRESHOLD;
  const isAppointmentReady = score >= APPOINTMENT_THRESHOLD;

  const status: LeadStatus = isAppointmentReady
    ? LeadStatus.CITA_AGENDADA
    : isQualified
      ? LeadStatus.CALIFICADO
      : LeadStatus.PENDIENTE;

  const scheduledDate = isAppointmentReady ? getNextAvailableHour() : null;

  const intentAnalysis = `Niche "${data.nicho}" base weight applied. Detected ${matchedKeywords.length} buying-intent signal(s)${
    matchedKeywords.length > 0 ? ` (${matchedKeywords.join(", ")})` : ""
  }. Composite score: ${score}/100.`;

  try {
    const lead = await prisma.lead.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        nicho: data.nicho,
        message: data.message,
        leadScore: score,
        intentAnalysis,
        status,
        scheduledDate,
      },
    });

    return NextResponse.json({ lead }, { status: 201 });
  } catch (err) {
    console.error("[sales-assistant] Failed to persist lead:", err);
    return NextResponse.json({ error: "Failed to synchronize lead with the database." }, { status: 500 });
  }
}
