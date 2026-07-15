"use server";

import { revalidatePath } from "next/cache";
import { requireSession, requireAdminAction } from "../../../lib/auth/session";
import { prisma } from "../../../lib/prisma";
import { LeadStatus, type Lead } from "../../../generated/prisma/client";
import { getCompanyFeatureFlags } from "../../../lib/subscriptions/features";
import { isTrialActive } from "../../../lib/subscriptions/trial";
import { getLeadUsage } from "../../../lib/leads/queries";
import { createLeadRecord, findDuplicateLead, notifyLeadCreated } from "../../../lib/leads/create-lead";
import { manualLeadSchema, csvLeadRowSchema } from "../../../lib/leads/lead.schemas";
import type { AddLeadState } from "./add-lead-state";
import type { CsvImportState, CsvImportSummary } from "./csv-import-state";

async function assertLeadIngestionAllowed(companyId: string): Promise<string | null> {
  const flags = await getCompanyFeatureFlags(companyId);
  if (!flags.leadManagement) {
    return "Your trial has ended. Upgrade to capture real leads.";
  }
  return null;
}

export async function createLeadAction(_prevState: AddLeadState, formData: FormData): Promise<AddLeadState> {
  const session = await requireSession();
  const companyId = session.user.companyId;

  const lockError = await assertLeadIngestionAllowed(companyId);
  if (lockError) {
    return { status: "error", errorMessage: lockError };
  }

  const parsed = manualLeadSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    companyName: formData.get("companyName"),
    nicho: formData.get("nicho"),
    source: formData.get("source"),
    message: formData.get("message"),
    status: formData.get("status"),
  });

  if (!parsed.success) {
    return { status: "error", errorMessage: parsed.error.issues[0]?.message ?? "Invalid lead." };
  }

  const data = parsed.data;

  const company = await prisma.company.findUnique({
    where: { id: companyId },
    select: { subscriptionPlanCode: true, subscriptionStatus: true, trialEndsAt: true },
  });
  const usage = await getLeadUsage(companyId, company?.subscriptionPlanCode ?? "FREE", company ? isTrialActive(company) : false);
  if (usage.isAtLimit) {
    return {
      status: "error",
      errorMessage: `You have reached your plan limit (${usage.limit} leads). Upgrade for unlimited leads.`,
    };
  }

  let lead: Lead;
  try {
    const result = await prisma.$transaction(async (tx) => {
      const duplicate = await findDuplicateLead(tx, companyId, data.email, data.phone);
      if (duplicate) return { duplicate: true as const };

      const created = await createLeadRecord(tx, {
        companyId,
        name: `${data.firstName} ${data.lastName}`.trim(),
        email: data.email,
        phone: data.phone,
        nicho: data.nicho,
        companyName: data.companyName,
        message: data.message,
        source: data.source ?? "Manual Entry",
        statusOverride: data.status as LeadStatus,
        purgeDemoLeads: true,
      });
      return { duplicate: false as const, lead: created };
    });

    if (result.duplicate) {
      return {
        status: "error",
        errorMessage: "A lead with this email or phone number already exists in your workspace.",
      };
    }
    lead = result.lead;
  } catch (err) {
    console.error("[leads] Failed to create manual lead:", err);
    return { status: "error", errorMessage: "Failed to save this lead. Please try again." };
  }

  await notifyLeadCreated(lead);

  revalidatePath("/dashboard/leads");
  return { status: "success" };
}

interface RawCsvRow {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  companyName?: string;
  nicho?: string;
  source?: string;
  message?: string;
  status?: string;
}

export async function importLeadsCsvAction(_prevState: CsvImportState, formData: FormData): Promise<CsvImportState> {
  const session = await requireSession();
  const companyId = session.user.companyId;

  const lockError = await assertLeadIngestionAllowed(companyId);
  if (lockError) {
    return { status: "error", errorMessage: lockError };
  }

  const rawRowsJson = String(formData.get("rows") ?? "");
  let rawRows: RawCsvRow[];
  try {
    rawRows = JSON.parse(rawRowsJson);
    if (!Array.isArray(rawRows)) throw new Error("not an array");
  } catch {
    return { status: "error", errorMessage: "No valid rows to import." };
  }

  if (rawRows.length === 0) {
    return { status: "error", errorMessage: "The file has no data rows to import." };
  }
  if (rawRows.length > 1000) {
    return { status: "error", errorMessage: "Import files are limited to 1000 rows at a time." };
  }

  const company = await prisma.company.findUnique({
    where: { id: companyId },
    select: { subscriptionPlanCode: true, subscriptionStatus: true, trialEndsAt: true },
  });
  const usage = await getLeadUsage(companyId, company?.subscriptionPlanCode ?? "FREE", company ? isTrialActive(company) : false);
  const remainingSlots = usage.limit === null ? Infinity : Math.max(0, usage.limit - usage.count);

  const summary: CsvImportSummary = { total: rawRows.length, imported: 0, duplicates: 0, skipped: 0, failed: 0, errors: [] };
  let purgedDemoLeads = false;

  for (let i = 0; i < rawRows.length; i += 1) {
    const rowNumber = i + 2; // header is row 1
    if (summary.imported >= remainingSlots) {
      summary.skipped += 1;
      summary.errors.push({ row: rowNumber, reason: "Skipped: plan lead limit reached." });
      continue;
    }

    const parsed = csvLeadRowSchema.safeParse(rawRows[i]);
    if (!parsed.success) {
      summary.skipped += 1;
      summary.errors.push({ row: rowNumber, reason: parsed.error.issues[0]?.message ?? "Invalid row." });
      continue;
    }

    const data = parsed.data;
    try {
      const result = await prisma.$transaction(async (tx) => {
        const duplicate = await findDuplicateLead(tx, companyId, data.email, data.phone);
        if (duplicate) return { duplicate: true as const };

        const created = await createLeadRecord(tx, {
          companyId,
          name: `${data.firstName} ${data.lastName}`.trim(),
          email: data.email,
          phone: data.phone,
          nicho: data.nicho,
          companyName: data.companyName,
          message: data.message,
          source: data.source ?? "CSV Import",
          statusOverride: data.status as LeadStatus | undefined,
          purgeDemoLeads: !purgedDemoLeads,
        });
        return { duplicate: false as const, lead: created };
      });

      if (result.duplicate) {
        summary.duplicates += 1;
        summary.errors.push({ row: rowNumber, reason: "Duplicate: a lead with this email or phone number already exists." });
        continue;
      }

      purgedDemoLeads = true;
      summary.imported += 1;
      await notifyLeadCreated(result.lead);
    } catch (err) {
      console.error(`[leads] CSV row ${rowNumber} failed:`, err);
      summary.failed += 1;
      summary.errors.push({ row: rowNumber, reason: "Failed to save this row." });
    }
  }

  revalidatePath("/dashboard/leads");
  return { status: "success", summary };
}

// Row-level delete from the leads list — same admin gate and tenant-scoped deleteMany as
// deleteLeadAction (app/dashboard/leads/[id]/actions.ts), but no redirect: the caller is
// already on /dashboard/leads and revalidatePath alone refreshes the table in place, which
// keeps the current filters/sort/page in the URL instead of resetting them.
export async function deleteLeadFromListAction(formData: FormData): Promise<void> {
  const session = await requireAdminAction();
  const leadId = String(formData.get("leadId") ?? "");
  if (!leadId) return;

  await prisma.lead.deleteMany({ where: { id: leadId, companyId: session.user.companyId } });

  revalidatePath("/dashboard/leads");
}
