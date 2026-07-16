import { ActivityType, LeadStatus, SalesStatus, type Lead, type NextActionType } from "../../generated/prisma/client";
import type {
  ConversionTrendPoint,
  DashboardStats,
  LeadsByDayPoint,
  LeadsByIndustryPoint,
  LeadsByScorePoint,
  LeadsPageFilters,
  LeadsPageResult,
  RecentActivityItem,
  GlobalRecentActivityItem,
  TodaysFollowUpItem,
} from "../leads/queries";
import type {
  GlobalAgentResponseSpeedMetrics,
  GlobalIndustryPipelinePoint,
  GlobalLeadVolumeForecastPoint,
  PlatformSummary,
} from "../leads/global-analytics-queries";
import { HOT_LEAD_SCORE_THRESHOLD } from "../leads/scoring";
import { encodeIntentAnalysis } from "../leads/intent-analysis-format";
import type { ApiKeyRow } from "../../app/dashboard/settings/_components/api-keys-settings";
import type { TeamMemberRow } from "../../app/dashboard/settings/_components/team-members-settings";
import type { TeamSeatUsage } from "../subscriptions/team";
import { MOCK_COMPANY_ID, MOCK_COMPANY_NAME, MOCK_USER_NAME, MOCK_FIRST_LEAD_ID } from "./constants";

export { MOCK_COMPANY_ID, MOCK_COMPANY_NAME, MOCK_USER_NAME, MOCK_FIRST_LEAD_ID };

function daysAgo(days: number, hour = 10): Date {
  const date = new Date();
  date.setHours(hour, 15, 0, 0);
  date.setDate(date.getDate() - days);
  return date;
}

function atTime(daysFromNow: number, hour: number, minute = 0): Date {
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  date.setDate(date.getDate() + daysFromNow);
  return date;
}

interface MockLeadSeed {
  id: string;
  name: string;
  email: string;
  phone: string;
  nicho: string;
  companyName: string;
  message: string;
  leadScore: number;
  intentAnalysis: string;
  clientIntent: string;
  recommendedAction: string;
  confidenceScore: number;
  status: LeadStatus;
  daysAgoCreated: number;
  scheduledInDays: number | null;
  salesStatus: SalesStatus;
  nextAction: NextActionType | null;
  // Follow-up time as { daysFromNow, hour, minute } — null means no follow-up scheduled.
  followUp: { daysFromNow: number; hour: number; minute?: number } | null;
}

const MOCK_LEAD_SEEDS: MockLeadSeed[] = [
  {
    id: MOCK_FIRST_LEAD_ID,
    name: "Sarah Whitfield",
    email: "sarah.whitfield@brightsmile-dental.com",
    phone: "+1 (415) 555-0142",
    nicho: "Clinica",
    companyName: "Brightsmile Dental Group",
    message: "Hi, I saw your ad for teeth whitening and I'm very interested — what's your soonest availability this week?",
    leadScore: 92,
    intentAnalysis: encodeIntentAnalysis({
      nicho: "Clinica",
      score: 92,
      positiveSignals: [
        { category: "GENERAL_INTEREST", phrase: "very interested" },
        { category: "DEMO_REQUEST", phrase: "soonest availability" },
      ],
      negativeSignals: [],
      urgencyHits: ["this week"],
      comboBonuses: [],
      stage: "READY_TO_BUY",
      confidenceScore: 0.94,
    }),
    clientIntent: "READY_TO_BUY",
    recommendedAction: "CONFIRM_APPOINTMENT",
    confidenceScore: 0.94,
    status: LeadStatus.CITA_AGENDADA,
    daysAgoCreated: 1,
    scheduledInDays: 2,
    salesStatus: SalesStatus.NEGOTIATING,
    nextAction: "MEETING",
    followUp: { daysFromNow: 0, hour: 14 },
  },
  {
    id: "demo-lead-2",
    name: "Marcus Chen",
    email: "marcus.chen@chenrealty.com",
    phone: "+1 (312) 555-0198",
    nicho: "BienesRaices",
    companyName: "Chen Realty Partners",
    message: "What are your commission rates for listing a 3-bedroom property in the downtown area?",
    leadScore: 78,
    intentAnalysis: encodeIntentAnalysis({
      nicho: "BienesRaices",
      score: 78,
      positiveSignals: [{ category: "PRICING", phrase: "commission rates" }],
      negativeSignals: [],
      urgencyHits: [],
      comboBonuses: [],
      stage: "PRICE_EVALUATION",
      confidenceScore: 0.81,
    }),
    clientIntent: "PRICE_EVALUATION",
    recommendedAction: "SCHEDULE_FOLLOWUP",
    confidenceScore: 0.81,
    status: LeadStatus.CALIFICADO,
    daysAgoCreated: 2,
    scheduledInDays: null,
    salesStatus: SalesStatus.CONTACTED,
    nextAction: "CALL",
    followUp: { daysFromNow: 0, hour: 10 },
  },
  {
    id: "demo-lead-3",
    name: "Isabella Ortiz",
    email: "isabella.ortiz@gmail.com",
    phone: "+1 (713) 555-0176",
    nicho: "Seguros",
    companyName: "",
    message: "Just looking into life insurance options for my family, not sure yet what we need.",
    leadScore: 45,
    intentAnalysis: encodeIntentAnalysis({
      nicho: "Seguros",
      score: 45,
      positiveSignals: [{ category: "GENERAL_INTEREST", phrase: "just looking into" }],
      negativeSignals: [{ category: "NEGATIVE", phrase: "not sure yet what we need" }],
      urgencyHits: [],
      comboBonuses: [],
      stage: "EARLY_RESEARCH",
      confidenceScore: 0.63,
    }),
    clientIntent: "EARLY_RESEARCH",
    recommendedAction: "NURTURE_SEQUENCE",
    confidenceScore: 0.63,
    status: LeadStatus.PENDIENTE,
    daysAgoCreated: 4,
    scheduledInDays: null,
    salesStatus: SalesStatus.NEW,
    nextAction: null,
    followUp: null,
  },
  {
    id: "demo-lead-4",
    name: "David Thompson",
    email: "d.thompson@thompsonlaw.com",
    phone: "+1 (206) 555-0134",
    nicho: "Abogados",
    companyName: "Thompson & Associates",
    message: "I need to schedule a consultation about a contract dispute as soon as possible.",
    leadScore: 88,
    intentAnalysis: encodeIntentAnalysis({
      nicho: "Abogados",
      score: 88,
      positiveSignals: [{ category: "DEMO_REQUEST", phrase: "schedule a consultation" }],
      negativeSignals: [],
      urgencyHits: ["as soon as possible"],
      comboBonuses: [],
      stage: "READY_TO_BUY",
      confidenceScore: 0.9,
    }),
    clientIntent: "READY_TO_BUY",
    recommendedAction: "CONFIRM_APPOINTMENT",
    confidenceScore: 0.9,
    status: LeadStatus.CITA_AGENDADA,
    daysAgoCreated: 3,
    scheduledInDays: 5,
    salesStatus: SalesStatus.FOLLOW_UP_SCHEDULED,
    nextAction: "DEMO",
    followUp: { daysFromNow: 0, hour: 16, minute: 30 },
  },
  {
    id: "demo-lead-5",
    name: "Priya Natarajan",
    email: "priya.n@outlook.com",
    phone: "+1 (480) 555-0159",
    nicho: "Autos",
    companyName: "",
    message: "Do you have any SUVs in stock under $35,000? Just comparing a few dealerships right now.",
    leadScore: 61,
    intentAnalysis: encodeIntentAnalysis({
      nicho: "Autos",
      score: 61,
      positiveSignals: [{ category: "COMPARISON", phrase: "comparing a few dealerships" }],
      negativeSignals: [],
      urgencyHits: [],
      comboBonuses: [],
      stage: null,
      confidenceScore: 0.72,
    }),
    clientIntent: "GENERAL_INQUIRY",
    recommendedAction: "SCHEDULE_FOLLOWUP",
    confidenceScore: 0.72,
    status: LeadStatus.PENDIENTE,
    daysAgoCreated: 6,
    scheduledInDays: null,
    salesStatus: SalesStatus.ATTEMPTED_CONTACT,
    nextAction: "EMAIL",
    followUp: { daysFromNow: 3, hour: 9 },
  },
  {
    id: "demo-lead-6",
    name: "Olivia Bennett",
    email: "olivia.bennett@yahoo.com",
    phone: "+1 (602) 555-0187",
    nicho: "Clinica",
    companyName: "",
    message: "What does a routine checkup cost if I don't have insurance?",
    leadScore: 35,
    intentAnalysis: encodeIntentAnalysis({
      nicho: "Clinica",
      score: 35,
      positiveSignals: [{ category: "PRICING", phrase: "cost" }],
      negativeSignals: [{ category: "NEGATIVE", phrase: "don't have insurance" }],
      urgencyHits: [],
      comboBonuses: [],
      stage: "EARLY_RESEARCH",
      confidenceScore: 0.58,
    }),
    clientIntent: "EARLY_RESEARCH",
    recommendedAction: "NURTURE_SEQUENCE",
    confidenceScore: 0.58,
    status: LeadStatus.PENDIENTE,
    daysAgoCreated: 8,
    scheduledInDays: null,
    salesStatus: SalesStatus.LOST,
    nextAction: null,
    followUp: null,
  },
  {
    id: "demo-lead-7",
    name: "James Okafor",
    email: "james.okafor@okaforholdings.com",
    phone: "+1 (346) 555-0121",
    nicho: "BienesRaices",
    companyName: "Okafor Holdings",
    message: "We'd like to move forward with listing our two properties this month — please call me today.",
    leadScore: 95,
    intentAnalysis: encodeIntentAnalysis({
      nicho: "BienesRaices",
      score: 95,
      positiveSignals: [{ category: "READY_TO_BUY", phrase: "move forward" }],
      negativeSignals: [],
      urgencyHits: ["this month", "today"],
      comboBonuses: [],
      stage: "READY_TO_BUY",
      confidenceScore: 0.97,
    }),
    clientIntent: "READY_TO_BUY",
    recommendedAction: "CONFIRM_APPOINTMENT",
    confidenceScore: 0.97,
    status: LeadStatus.CITA_AGENDADA,
    daysAgoCreated: 0,
    scheduledInDays: 1,
    salesStatus: SalesStatus.WON,
    nextAction: null,
    // Follow-up time set despite being Won, to demonstrate Today's Follow-ups correctly
    // excludes closed deals even when a stale followUpAt is still on the record.
    followUp: { daysFromNow: 0, hour: 11 },
  },
];

export const MOCK_LEADS: Lead[] = MOCK_LEAD_SEEDS.map((seed) => {
  const createdAt = daysAgo(seed.daysAgoCreated);
  return {
    id: seed.id,
    companyId: MOCK_COMPANY_ID,
    name: seed.name,
    email: seed.email,
    phone: seed.phone,
    nicho: seed.nicho,
    companyName: seed.companyName || null,
    message: seed.message,
    source: "Chatbot Widget",
    leadScore: seed.leadScore,
    intentAnalysis: seed.intentAnalysis,
    clientIntent: seed.clientIntent,
    recommendedAction: seed.recommendedAction,
    confidenceScore: seed.confidenceScore,
    status: seed.status,
    scheduledDate: seed.scheduledInDays != null ? daysAgo(-seed.scheduledInDays) : null,
    salesStatus: seed.salesStatus,
    nextAction: seed.nextAction,
    followUpAt: seed.followUp ? atTime(seed.followUp.daysFromNow, seed.followUp.hour, seed.followUp.minute ?? 0) : null,
    followUpReminderSentAt: null,
    assignedToId: null,
    isDemo: true,
    createdAt,
    updatedAt: createdAt,
  };
});

export function getMockDashboardStats(): DashboardStats {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const totalLeads = MOCK_LEADS.length;
  const hotLeads = MOCK_LEADS.filter((lead) => lead.leadScore >= HOT_LEAD_SCORE_THRESHOLD).length;
  const newLeadsToday = MOCK_LEADS.filter((lead) => lead.createdAt >= today).length;
  const averageLeadScore = Math.round(MOCK_LEADS.reduce((sum, lead) => sum + lead.leadScore, 0) / totalLeads);

  // Mock leads are never assigned (see MOCK_LEADS) — the sandbox always renders the admin's
  // "Leads per Member"/assigned-vs-unassigned cards with everything unassigned.
  return { totalLeads, hotLeads, averageLeadScore, newLeadsToday, assignedLeads: 0, unassignedLeads: totalLeads };
}

const RECENT_DAYS_WINDOW = 14;

function startOfDay(date: Date): Date {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function dateKey(date: Date): string {
  return startOfDay(date).toISOString().slice(0, 10);
}

export function getMockLeadsByDayChartData(): LeadsByDayPoint[] {
  const since = startOfDay(new Date());
  since.setDate(since.getDate() - (RECENT_DAYS_WINDOW - 1));

  const counts = new Map<string, number>();
  for (let i = 0; i < RECENT_DAYS_WINDOW; i += 1) {
    const day = new Date(since);
    day.setDate(day.getDate() + i);
    counts.set(dateKey(day), 0);
  }

  for (const lead of MOCK_LEADS) {
    const key = dateKey(lead.createdAt);
    if (counts.has(key)) counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return Array.from(counts.entries()).map(([date, count]) => ({ date, count }));
}

const SCORE_BUCKETS = [
  { label: "0-39", min: 0, max: 39 },
  { label: "40-69", min: 40, max: 69 },
  { label: "70-84", min: 70, max: 84 },
  { label: "85-100", min: 85, max: 100 },
] as const;

export function getMockLeadsByScoreChartData(): LeadsByScorePoint[] {
  return SCORE_BUCKETS.map((bucket) => ({
    range: bucket.label,
    count: MOCK_LEADS.filter((lead) => lead.leadScore >= bucket.min && lead.leadScore <= bucket.max).length,
  }));
}

export function getMockLeadsByIndustryChartData(): LeadsByIndustryPoint[] {
  const counts = new Map<string, number>();
  for (const lead of MOCK_LEADS) {
    counts.set(lead.nicho, (counts.get(lead.nicho) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([industry, count]) => ({ industry, count }))
    .sort((a, b) => b.count - a.count);
}

export function getMockConversionTrend(): ConversionTrendPoint[] {
  const since = startOfDay(new Date());
  since.setDate(since.getDate() - (RECENT_DAYS_WINDOW - 1));

  const totals = new Map<string, { total: number; converted: number }>();
  for (let i = 0; i < RECENT_DAYS_WINDOW; i += 1) {
    const day = new Date(since);
    day.setDate(day.getDate() + i);
    totals.set(dateKey(day), { total: 0, converted: 0 });
  }

  for (const lead of MOCK_LEADS) {
    const key = dateKey(lead.createdAt);
    const bucket = totals.get(key);
    if (!bucket) continue;
    bucket.total += 1;
    if (lead.status === LeadStatus.CITA_AGENDADA) bucket.converted += 1;
  }

  return Array.from(totals.entries()).map(([date, { total, converted }]) => ({
    date,
    totalLeads: total,
    conversionRate: total > 0 ? Math.round((converted / total) * 100) : 0,
  }));
}

const MOCK_ACTIVITY_LOG: { id: string; type: ActivityType; message: string; daysAgoCreated: number; leadName: string | null; userName: string | null }[] = [
  { id: "activity-1", type: ActivityType.LEAD_CREATED, message: "New lead captured from inbound intake form.", daysAgoCreated: 0, leadName: "James Okafor", userName: null },
  { id: "activity-2", type: ActivityType.LEAD_SCORED, message: "Lead scored 95/100 — hot lead threshold exceeded.", daysAgoCreated: 0, leadName: "James Okafor", userName: null },
  { id: "activity-3", type: ActivityType.NOTIFICATION_SENT, message: "Hot lead alert sent via Slack and email.", daysAgoCreated: 0, leadName: "James Okafor", userName: null },
  { id: "activity-4", type: ActivityType.APPOINTMENT_SCHEDULED, message: "Appointment scheduled for consultation.", daysAgoCreated: 1, leadName: "Sarah Whitfield", userName: "Jordan Reyes" },
  { id: "activity-5", type: ActivityType.LEAD_STATUS_CHANGED, message: "Status changed to Qualified.", daysAgoCreated: 2, leadName: "Marcus Chen", userName: "Jordan Reyes" },
  { id: "activity-6", type: ActivityType.NOTE_ADDED, message: "Internal note added: \"Follow up after site visit.\"", daysAgoCreated: 2, leadName: "Marcus Chen", userName: "Jordan Reyes" },
  { id: "activity-7", type: ActivityType.LEAD_CREATED, message: "New lead captured from inbound intake form.", daysAgoCreated: 3, leadName: "David Thompson", userName: null },
  { id: "activity-8", type: ActivityType.TEAM_MEMBER_ADDED, message: "Added a new team member to the workspace.", daysAgoCreated: 5, leadName: null, userName: "Jordan Reyes" },
  { id: "activity-9", type: ActivityType.LEAD_CREATED, message: "New lead captured from inbound intake form.", daysAgoCreated: 6, leadName: "Priya Natarajan", userName: null },
  { id: "activity-10", type: ActivityType.USER_LOGIN, message: "Signed in to the dashboard.", daysAgoCreated: 8, leadName: null, userName: "Jordan Reyes" },
  { id: "activity-11", type: ActivityType.SALES_STATUS_CHANGED, message: "Changed sales status to Negotiating.", daysAgoCreated: 1, leadName: "David Thompson", userName: "Alex Kim" },
  { id: "activity-12", type: ActivityType.NOTE_ADDED, message: "Internal note added: \"Sent updated pricing sheet.\"", daysAgoCreated: 3, leadName: "Priya Natarajan", userName: "Alex Kim" },
  { id: "activity-13", type: ActivityType.FOLLOWUP_SCHEDULED, message: "Scheduled a follow-up call.", daysAgoCreated: 4, leadName: "Sarah Whitfield", userName: "Morgan Diaz" },
];

export function getMockRecentActivity(take = 10): RecentActivityItem[] {
  return MOCK_ACTIVITY_LOG.slice(0, take).map((entry) => ({
    id: entry.id,
    type: entry.type,
    message: entry.message,
    createdAt: daysAgo(entry.daysAgoCreated),
    leadName: entry.leadName,
    userName: entry.userName,
  }));
}

export interface MockTeamMemberDetail {
  activity: RecentActivityItem[];
  leadsUpdated: number;
  notesAdded: number;
  salesStatusChanges: number;
  followUpsScheduled: number;
  lastLogin: Date | null;
  // Mock leads are never assigned (see MOCK_LEADS) — always 0, mirroring the real Team Member
  // Details page for a member with no assigned leads yet.
  assignedLeads: number;
  wonLeads: number;
  lostLeads: number;
  followUpsDue: number;
  hotLeads: number;
  negotiating: number;
  conversionRate: number;
}

const MOCK_TEAM_MEMBER_NAMES: Record<string, string> = {
  "team-1": "Jordan Reyes",
  "team-2": "Alex Kim",
  "team-3": "Morgan Diaz",
};

export function getMockTeamMemberDetail(memberId: string): MockTeamMemberDetail {
  const name = MOCK_TEAM_MEMBER_NAMES[memberId] ?? null;
  const activity = getMockRecentActivity(MOCK_ACTIVITY_LOG.length).filter((entry) => entry.userName === name);

  return {
    activity,
    leadsUpdated: activity.filter((a) => a.type === ActivityType.LEAD_STATUS_CHANGED).length,
    notesAdded: activity.filter((a) => a.type === ActivityType.NOTE_ADDED).length,
    salesStatusChanges: activity.filter((a) => a.type === ActivityType.SALES_STATUS_CHANGED).length,
    followUpsScheduled: activity.filter((a) => a.type === ActivityType.FOLLOWUP_SCHEDULED).length,
    lastLogin: activity.find((a) => a.type === ActivityType.USER_LOGIN)?.createdAt ?? null,
    assignedLeads: 0,
    wonLeads: 0,
    lostLeads: 0,
    followUpsDue: 0,
    hotLeads: 0,
    negotiating: 0,
    conversionRate: 0,
  };
}

export function getMockGlobalRecentActivity(take = 20): GlobalRecentActivityItem[] {
  return getMockRecentActivity(take).map((entry) => ({ ...entry, companyName: MOCK_COMPANY_NAME }));
}

export function getMockTodaysFollowUps(): TodaysFollowUpItem[] {
  const start = startOfDay(new Date());
  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  return MOCK_LEADS.filter(
    (lead) =>
      lead.followUpAt != null &&
      lead.followUpAt >= start &&
      lead.followUpAt < end &&
      lead.salesStatus !== SalesStatus.WON &&
      lead.salesStatus !== SalesStatus.LOST,
  )
    .sort((a, b) => (a.followUpAt as Date).getTime() - (b.followUpAt as Date).getTime())
    .map((lead) => ({ id: lead.id, name: lead.name, nextAction: lead.nextAction, followUpAt: lead.followUpAt as Date }));
}

export function getMockLeadIndustries(): string[] {
  return Array.from(new Set(MOCK_LEADS.map((lead) => lead.nicho))).sort();
}

export function getMockLeadsPage(filters: LeadsPageFilters): LeadsPageResult {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = filters.pageSize ?? 10;
  const sortField = filters.sortField;
  const sortDirection = filters.sortDirection ?? "desc";

  let filtered = MOCK_LEADS.slice();

  if (filters.status) filtered = filtered.filter((lead) => lead.status === filters.status);
  if (filters.salesStatus) filtered = filtered.filter((lead) => lead.salesStatus === filters.salesStatus);
  if (filters.industry) filtered = filtered.filter((lead) => lead.nicho === filters.industry);
  if (filters.search) {
    const search = filters.search.toLowerCase();
    filtered = filtered.filter(
      (lead) =>
        lead.name.toLowerCase().includes(search) ||
        lead.email.toLowerCase().includes(search) ||
        (lead.companyName ?? "").toLowerCase().includes(search),
    );
  }

  if (sortField) {
    filtered.sort((a, b) => {
      const aValue = a[sortField];
      const bValue = b[sortField];
      let comparison = 0;
      if (aValue instanceof Date && bValue instanceof Date) comparison = aValue.getTime() - bValue.getTime();
      else if (typeof aValue === "number" && typeof bValue === "number") comparison = aValue - bValue;
      else comparison = String(aValue).localeCompare(String(bValue));
      return sortDirection === "asc" ? comparison : -comparison;
    });
  } else {
    // Same default as the real getLeadsPage: hottest leadScore first, newest createdAt as the
    // tiebreaker within a given score.
    filtered.sort((a, b) => b.leadScore - a.leadScore || b.createdAt.getTime() - a.createdAt.getTime());
  }

  const totalCount = filtered.length;
  const start = (page - 1) * pageSize;
  // Mock leads are never assigned (see MOCK_LEADS) — mirrors the real getLeadsPage's
  // `assignedTo` include shape so LeadsTable renders both without a type split.
  const leads = filtered.slice(start, start + pageSize).map((lead) => ({ ...lead, assignedTo: null }));

  return { leads, totalCount, page, pageSize, totalPages: Math.max(1, Math.ceil(totalCount / pageSize)) };
}

export interface MockLeadDetail extends Lead {
  scoreHistory: { id: string; score: number; status: LeadStatus; createdAt: Date }[];
  activityLogs: { id: string; message: string; createdAt: Date }[];
  notes: { id: string; body: string; createdAt: Date; authorName: string }[];
}

export function getMockLeadById(id: string): MockLeadDetail | null {
  const lead = MOCK_LEADS.find((candidate) => candidate.id === id);
  if (!lead) return null;

  if (lead.id !== MOCK_FIRST_LEAD_ID) {
    return { ...lead, scoreHistory: [], activityLogs: [], notes: [] };
  }

  return {
    ...lead,
    scoreHistory: [
      { id: "score-1", score: 62, status: LeadStatus.PENDIENTE, createdAt: daysAgo(1, 9) },
      { id: "score-2", score: 92, status: LeadStatus.CITA_AGENDADA, createdAt: daysAgo(1, 11) },
    ],
    activityLogs: [
      { id: "lead-activity-1", message: "Lead captured from inbound intake form.", createdAt: daysAgo(1, 9) },
      { id: "lead-activity-2", message: "Appointment scheduled for consultation.", createdAt: daysAgo(1, 11) },
    ],
    notes: [
      {
        id: "note-1",
        body: "Called to confirm the appointment time — she prefers a morning slot.",
        createdAt: daysAgo(0, 8),
        authorName: MOCK_USER_NAME,
      },
    ],
  };
}

export const MOCK_TEAM_OWNER_USER_ID = "mock-user-jordan";

export const MOCK_TEAM_MEMBERS: TeamMemberRow[] = [
  { id: "team-1", email: "jordan.reyes@brightfieldgroup.com", role: "ADMIN", status: "ACTIVE", userId: MOCK_TEAM_OWNER_USER_ID, mustChangePassword: false },
  { id: "team-2", email: "alex.kim@brightfieldgroup.com", role: "USER", status: "ACTIVE", userId: "mock-user-alex", mustChangePassword: false },
  { id: "team-3", email: "morgan.diaz@brightfieldgroup.com", role: "USER", status: "ACTIVE", userId: "mock-user-morgan", mustChangePassword: true },
];

// 3 active members (one still pending its first password change) against a STARTER-sized plan.
export const MOCK_TEAM_SEAT_USAGE: TeamSeatUsage = { used: 3, limit: 5, atLimit: false };

export const MOCK_LAST_ACTIVE_BY_USER_ID: Record<string, string> = {
  [MOCK_TEAM_OWNER_USER_ID]: "Today",
  "mock-user-alex": "Yesterday",
};

export const MOCK_API_KEYS: ApiKeyRow[] = [
  {
    id: "key-1",
    name: "Zapier Sync",
    keyPrefix: "sk_live_7f2a",
    createdAtLabel: "Jun 12, 2026",
    lastUsedLabel: "Jul 1, 2026, 9:14 AM",
    isRevoked: false,
  },
  {
    id: "key-2",
    name: "Legacy Integration",
    keyPrefix: "sk_live_1c9d",
    createdAtLabel: "Feb 3, 2026",
    lastUsedLabel: "Never",
    isRevoked: true,
  },
];

export const MOCK_NOTIFICATION_SETTINGS = {
  adminEmail: "jordan.reyes@brightfieldgroup.com",
  slackEnabled: true,
  slackUrl: "https://hooks.slack.com/services/T00000/B00000/xxxxxxxxxxxxxxxxxxxxxxxx",
  webhookEnabled: false,
  webhookUrl: "",
};

export function getMockPlatformSummary(): PlatformSummary {
  return {
    totalCompanies: 42,
    totalUsers: 187,
    totalLeads: 3641,
    hotLeads: 512,
    totalNotificationsSent: 9284,
    notificationsByChannel: [
      { channel: "EMAIL", count: 4102 },
      { channel: "SLACK", count: 2837 },
      { channel: "WHATSAPP", count: 1590 },
      { channel: "WEBHOOK", count: 512 },
      { channel: "SMS", count: 243 },
    ],
  };
}

const FORECAST_MONTHS_WINDOW = 6;

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function getMockGlobalLeadVolumeForecast(): GlobalLeadVolumeForecastPoint[] {
  const since = startOfMonth(new Date());
  since.setMonth(since.getMonth() - (FORECAST_MONTHS_WINDOW - 1));

  const monthlyNewLeads = [412, 458, 501, 489, 560, 612];
  let cumulative = 1609;

  return Array.from({ length: FORECAST_MONTHS_WINDOW }, (_, i) => {
    const month = new Date(since);
    month.setMonth(month.getMonth() + i);
    const newLeads = monthlyNewLeads[i] ?? 0;
    cumulative += newLeads;
    return { month: monthKey(month), newLeads, cumulativeLeads: cumulative };
  });
}

export function getMockGlobalIndustryPipelineMatrix(): GlobalIndustryPipelinePoint[] {
  return [
    { industry: "BienesRaices", pipelineValue: 48210, leadCount: 612 },
    { industry: "Clinica", pipelineValue: 39870, leadCount: 548 },
    { industry: "Abogados", pipelineValue: 27650, leadCount: 341 },
    { industry: "Autos", pipelineValue: 21430, leadCount: 289 },
    { industry: "Seguros", pipelineValue: 16920, leadCount: 245 },
  ].sort((a, b) => b.pipelineValue - a.pipelineValue);
}

export function getMockGlobalAgentResponseSpeedMetrics(): GlobalAgentResponseSpeedMetrics {
  return {
    buckets: [
      { bucket: "<10s", count: 1820 },
      { bucket: "10-30s", count: 940 },
      { bucket: "30-60s", count: 312 },
      { bucket: ">60s", count: 118 },
    ],
    averageSeconds: 18,
    sampleSize: 3190,
  };
}

export interface MockCompanyRow {
  id: string;
  name: string;
  userCount: number;
  leadCount: number;
  createdAt: Date;
}

export const MOCK_COMPANIES: MockCompanyRow[] = [
  { id: MOCK_COMPANY_ID, name: MOCK_COMPANY_NAME, userCount: 3, leadCount: MOCK_LEADS.length, createdAt: daysAgo(180) },
  { id: "demo-company-2", name: "Northgate Automotive", userCount: 5, leadCount: 289, createdAt: daysAgo(240) },
  { id: "demo-company-3", name: "Harborview Legal", userCount: 2, leadCount: 341, createdAt: daysAgo(120) },
  { id: "demo-company-4", name: "Sunrise Insurance Partners", userCount: 8, leadCount: 245, createdAt: daysAgo(300) },
];
