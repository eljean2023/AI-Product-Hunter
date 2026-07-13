import type { Locale } from "../../utils/languages";

// Standard Intl.DateTimeFormat.formatToParts trick — the only reliable, dependency-free way to
// get "what is timeZone's UTC offset at this exact instant" (varies with DST). Sign convention:
// positive means local clock reads AHEAD of UTC (e.g. +120 for UTC+2), so `local = utc + offset`.
export function getTimeZoneOffsetMinutes(date: Date, timeZone: string): number {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const parts = Object.fromEntries(dtf.formatToParts(date).map((p) => [p.type, p.value]));
  const asUtc = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour),
    Number(parts.minute),
    Number(parts.second),
  );
  return Math.round((asUtc - date.getTime()) / 60000);
}

function localeTag(locale: Locale): string {
  return locale === "es" ? "es-ES" : locale === "fr" ? "fr-FR" : "en-US";
}

// The single formatting entry point for every display site (timeline, dashboard, tables,
// emails) — always pass the company's stored timezone (Company.timezone) so a date renders
// identically no matter which server process/runtime/browser happens to be rendering it.
// Never call Intl.DateTimeFormat/toLocaleString directly at a display call site.
export function formatInTimeZone(
  date: Date,
  timeZone: string,
  locale: Locale,
  options: Intl.DateTimeFormatOptions,
): string {
  return new Intl.DateTimeFormat(localeTag(locale), { ...options, timeZone }).format(date);
}

// Midnight of `date`'s calendar day as observed IN `timeZone`, returned as the equivalent UTC
// instant — used for "today" boundary queries (getDashboardStats' newLeadsToday,
// getTodaysFollowUps' due-today window) so "today" means the company's local day, not whatever
// day it happens to be in the server process's own timezone.
export function startOfDayInTimeZone(date: Date, timeZone: string): Date {
  const dtf = new Intl.DateTimeFormat("en-US", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
  const parts = Object.fromEntries(dtf.formatToParts(date).map((p) => [p.type, p.value]));
  const offsetMinutes = getTimeZoneOffsetMinutes(date, timeZone);
  const localMidnightAsUtcDigits = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day), 0, 0, 0);
  return new Date(localMidnightAsUtcDigits - offsetMinutes * 60000);
}

// Monday of `date`'s calendar week as observed IN `timeZone`, at local midnight — same
// "local wall-clock digits, shifted by the day's own UTC offset" building block as
// startOfDayInTimeZone, then walked back to Monday via plain UTC-date arithmetic (the same
// whole-day-stepping approach getLeadsByDayChartData already uses for its 14-day window).
export function startOfWeekInTimeZone(date: Date, timeZone: string): Date {
  const dayStart = startOfDayInTimeZone(date, timeZone);
  const weekday = new Intl.DateTimeFormat("en-US", { timeZone, weekday: "short" }).format(date);
  const weekdayIndex = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(weekday);
  const result = new Date(dayStart);
  result.setUTCDate(result.getUTCDate() - weekdayIndex);
  return result;
}

// The 1st of `date`'s calendar month as observed IN `timeZone`, at local midnight — same
// technique as startOfDayInTimeZone with the day-of-month digit fixed to 1.
export function startOfMonthInTimeZone(date: Date, timeZone: string): Date {
  const dtf = new Intl.DateTimeFormat("en-US", { timeZone, year: "numeric", month: "2-digit" });
  const parts = Object.fromEntries(dtf.formatToParts(date).map((p) => [p.type, p.value]));
  const offsetMinutes = getTimeZoneOffsetMinutes(date, timeZone);
  const localMonthStartAsUtcDigits = Date.UTC(Number(parts.year), Number(parts.month) - 1, 1, 0, 0, 0);
  return new Date(localMonthStartAsUtcDigits - offsetMinutes * 60000);
}

const BUSINESS_HOUR_START = 9;
const BUSINESS_HOUR_END = 17;

// Replaces lib/leads/scoring.ts's old local-time getNextAvailableHour: rolls forward to the next
// top-of-the-hour slot within the COMPANY's local business hours/weekdays. Works by shifting the
// instant into "local wall-clock digits, read via UTC methods" (offset shift), running the exact
// same rollover logic the old function ran with local Date methods, then shifting back by the
// (possibly different, if a DST transition was crossed) offset at the resulting instant. Safe for
// the coarse "mock scheduler" this backs (auto-scheduling AI demo appointments) — not a
// general-purpose calendar.
export function getNextAvailableHourInTimeZone(from: Date, timeZone: string): Date {
  const offsetMinutes = getTimeZoneOffsetMinutes(from, timeZone);
  const localWallClock = new Date(from.getTime() + offsetMinutes * 60000);

  localWallClock.setUTCMinutes(0, 0, 0);
  localWallClock.setUTCHours(localWallClock.getUTCHours() + 1);

  const isWeekend = localWallClock.getUTCDay() === 0 || localWallClock.getUTCDay() === 6;
  const isAfterHours =
    localWallClock.getUTCHours() >= BUSINESS_HOUR_END || localWallClock.getUTCHours() < BUSINESS_HOUR_START;

  if (isWeekend || isAfterHours) {
    do {
      localWallClock.setUTCDate(localWallClock.getUTCDate() + 1);
    } while (localWallClock.getUTCDay() === 0 || localWallClock.getUTCDay() === 6);
    localWallClock.setUTCHours(BUSINESS_HOUR_START, 0, 0, 0);
  }

  const approxUtc = new Date(localWallClock.getTime() - offsetMinutes * 60000);
  const finalOffsetMinutes = getTimeZoneOffsetMinutes(approxUtc, timeZone);
  return new Date(localWallClock.getTime() - finalOffsetMinutes * 60000);
}

// Validates a candidate IANA zone string (e.g. from a browser-detected hidden form field, which
// is user-controllable input) against the runtime's actual supported list, falling back to UTC
// for anything bogus/spoofed rather than persisting garbage or throwing.
export function isValidTimeZone(candidate: string): boolean {
  try {
    return Intl.supportedValuesOf("timeZone").includes(candidate);
  } catch {
    return false;
  }
}
