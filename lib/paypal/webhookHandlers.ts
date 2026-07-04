import { ActivityType, Prisma, SubscriptionPlanCode, SubscriptionStatus, UserRole } from "../../generated/prisma/client";
import { resolveCustomerFromSubscriptionEvent } from "./resolveCustomer";

const VALID_PLAN_CODES = new Set(Object.values(SubscriptionPlanCode));

function addOneMonth(from: Date): Date {
  const next = new Date(from);
  next.setMonth(next.getMonth() + 1);
  return next;
}

async function logActivity(
  tx: Prisma.TransactionClient,
  params: { companyId?: string | null; type: ActivityType; message: string; metadata?: Record<string, unknown> },
): Promise<void> {
  await tx.activityLog.create({
    data: {
      companyId: params.companyId ?? null,
      type: params.type,
      message: params.message,
      metadata: params.metadata as Prisma.InputJsonValue | undefined,
    },
  });
}

interface SubscriptionResource {
  id: string;
  custom_id?: string;
  status?: string;
  subscriber?: { payer_id?: string; email_address?: string };
  billing_info?: { next_billing_time?: string };
}

interface SaleResource {
  id: string;
  billing_agreement_id?: string;
  amount?: { total?: string; currency?: string };
}

async function handleSubscriptionCreated(tx: Prisma.TransactionClient, resource: SubscriptionResource): Promise<void> {
  const resolved = await resolveCustomerFromSubscriptionEvent(tx, {
    customId: resource.custom_id,
    payerEmail: resource.subscriber?.email_address,
  });
  await logActivity(tx, {
    companyId: resolved?.companyId,
    type: ActivityType.SUBSCRIPTION_PROVISIONED,
    message: `PayPal subscription ${resource.id} created, pending buyer approval.`,
    metadata: { subscriptionId: resource.id },
  });
}

async function handleSubscriptionActivated(tx: Prisma.TransactionClient, resource: SubscriptionResource): Promise<void> {
  const resolved = await resolveCustomerFromSubscriptionEvent(tx, {
    customId: resource.custom_id,
    payerEmail: resource.subscriber?.email_address,
  });

  if (!resolved) {
    console.error(`[paypal-webhook] Could not resolve customer for activated subscription ${resource.id}.`);
    await logActivity(tx, {
      type: ActivityType.SUBSCRIPTION_PROVISIONED,
      message: `Could not resolve customer for activated subscription ${resource.id}; provisioning skipped.`,
      metadata: { subscriptionId: resource.id },
    });
    return;
  }

  const company = await tx.company.findUnique({ where: { id: resolved.companyId } });
  if (!company) {
    console.error(`[paypal-webhook] Resolved companyId ${resolved.companyId} has no matching Company row; provisioning skipped.`);
    return;
  }

  // DEMO and USER become ADMIN on their first paid subscription. ADMIN/SUPER_ADMIN untouched.
  if (resolved.role === UserRole.DEMO || resolved.role === UserRole.USER) {
    await tx.user.update({ where: { id: resolved.userId }, data: { role: UserRole.ADMIN } });
  }

  const planCode =
    resolved.selectedPlan && VALID_PLAN_CODES.has(resolved.selectedPlan as SubscriptionPlanCode)
      ? (resolved.selectedPlan as SubscriptionPlanCode)
      : undefined;
  if (!planCode) {
    console.warn(`[paypal-webhook] Unrecognized selectedPlan "${resolved.selectedPlan}" on subscription ${resource.id}; leaving plan code unchanged.`);
  }

  const currentPeriodEnd = resource.billing_info?.next_billing_time
    ? new Date(resource.billing_info.next_billing_time)
    : addOneMonth(new Date());

  await tx.company.update({
    where: { id: company.id },
    data: {
      ...(planCode ? { subscriptionPlanCode: planCode } : {}),
      subscriptionStatus: SubscriptionStatus.ACTIVE,
      paypalCustomerId: resource.subscriber?.payer_id ?? resource.subscriber?.email_address ?? company.paypalCustomerId,
      paypalSubscriptionId: resource.id,
      subscriptionStartedAt: company.subscriptionStartedAt ?? new Date(),
      currentPeriodEnd,
      lastPaymentAt: new Date(),
    },
  });

  // Sandbox doesn't always fire PAYMENT.SALE.COMPLETED right after activation — record an
  // initial payment here so Billing History isn't empty until that event (if any) arrives.
  const existingPayment = await tx.subscriptionPayment.findFirst({ where: { paypalSubscriptionId: resource.id } });
  if (!existingPayment) {
    const plan = planCode ? await tx.subscriptionPlan.findUnique({ where: { code: planCode } }) : null;
    await tx.subscriptionPayment.create({
      data: {
        companyId: company.id,
        paypalSaleId: `activation-${resource.id}`,
        paypalSubscriptionId: resource.id,
        amount: plan?.monthlyPrice ?? 0,
        currency: plan?.currency ?? "USD",
        status: "ACTIVATED",
      },
    });
  }

  await logActivity(tx, {
    companyId: company.id,
    type: ActivityType.SUBSCRIPTION_PROVISIONED,
    message: `Subscription ${resource.id} provisioned for company ${company.id}.`,
    metadata: { subscriptionId: resource.id, planCode },
  });
  await logActivity(tx, {
    companyId: company.id,
    type: ActivityType.SUBSCRIPTION_ACTIVATED,
    message: `Subscription ${resource.id} activated.`,
    metadata: { subscriptionId: resource.id },
  });
}

async function findCompanyBySubscriptionId(tx: Prisma.TransactionClient, subscriptionId: string | undefined) {
  if (!subscriptionId) return null;
  return tx.company.findFirst({ where: { paypalSubscriptionId: subscriptionId } });
}

async function handlePaymentSaleCompleted(tx: Prisma.TransactionClient, resource: SaleResource): Promise<void> {
  const company = await findCompanyBySubscriptionId(tx, resource.billing_agreement_id);
  if (!company) {
    console.error(`[paypal-webhook] PAYMENT.SALE.COMPLETED for unknown subscription ${resource.billing_agreement_id}; skipping (no duplicate provisioning).`);
    return;
  }

  await tx.company.update({
    where: { id: company.id },
    data: {
      subscriptionStatus: SubscriptionStatus.ACTIVE,
      lastPaymentAt: new Date(),
      currentPeriodEnd: addOneMonth(new Date()),
    },
  });

  await tx.subscriptionPayment.upsert({
    where: { paypalSaleId: resource.id },
    update: {},
    create: {
      companyId: company.id,
      paypalSaleId: resource.id,
      paypalSubscriptionId: resource.billing_agreement_id,
      amount: resource.amount?.total ? Number(resource.amount.total) : 0,
      currency: resource.amount?.currency ?? "USD",
      status: "COMPLETED",
    },
  });

  await logActivity(tx, {
    companyId: company.id,
    type: ActivityType.PAYMENT_RECEIVED,
    message: `Payment received for subscription ${resource.billing_agreement_id}.`,
    metadata: { saleId: resource.id },
  });
}

async function handlePaymentSaleDenied(tx: Prisma.TransactionClient, resource: SaleResource): Promise<void> {
  const company = await findCompanyBySubscriptionId(tx, resource.billing_agreement_id);
  if (!company) {
    console.error(`[paypal-webhook] PAYMENT.SALE.DENIED for unknown subscription ${resource.billing_agreement_id}.`);
    return;
  }

  await tx.company.update({ where: { id: company.id }, data: { subscriptionStatus: SubscriptionStatus.PAST_DUE } });

  await tx.subscriptionPayment.upsert({
    where: { paypalSaleId: resource.id },
    update: {},
    create: {
      companyId: company.id,
      paypalSaleId: resource.id,
      paypalSubscriptionId: resource.billing_agreement_id,
      amount: resource.amount?.total ? Number(resource.amount.total) : 0,
      currency: resource.amount?.currency ?? "USD",
      status: "DENIED",
    },
  });

  await logActivity(tx, {
    companyId: company.id,
    type: ActivityType.PAYMENT_FAILED,
    message: `Payment denied for subscription ${resource.billing_agreement_id}.`,
    metadata: { saleId: resource.id },
  });
}

async function handleSubscriptionCancelled(tx: Prisma.TransactionClient, resource: SubscriptionResource): Promise<void> {
  const company = await findCompanyBySubscriptionId(tx, resource.id);
  if (!company) {
    console.error(`[paypal-webhook] BILLING.SUBSCRIPTION.CANCELLED for unknown subscription ${resource.id}.`);
    return;
  }

  await tx.company.update({
    where: { id: company.id },
    data: { subscriptionStatus: SubscriptionStatus.CANCELED, canceledAt: new Date() },
  });

  await logActivity(tx, {
    companyId: company.id,
    type: ActivityType.SUBSCRIPTION_CANCELED,
    message: `Subscription ${resource.id} canceled; access continues until ${company.currentPeriodEnd?.toISOString() ?? "the current period ends"}.`,
    metadata: { subscriptionId: resource.id },
  });
}

async function handleSubscriptionRenewed(tx: Prisma.TransactionClient, resource: SubscriptionResource): Promise<void> {
  const company = await findCompanyBySubscriptionId(tx, resource.id);
  if (!company) {
    console.error(`[paypal-webhook] BILLING.SUBSCRIPTION.RENEWED for unknown subscription ${resource.id}.`);
    return;
  }

  const currentPeriodEnd = resource.billing_info?.next_billing_time
    ? new Date(resource.billing_info.next_billing_time)
    : addOneMonth(new Date());

  await tx.company.update({
    where: { id: company.id },
    data: { currentPeriodEnd, lastPaymentAt: new Date(), subscriptionStatus: SubscriptionStatus.ACTIVE },
  });

  // PAYMENT.SALE.COMPLETED usually fires alongside a real renewal and carries the actual
  // amount (upserted by its own paypalSaleId) — only record a synthetic row here if nothing
  // for this subscription showed up in the last day, so a renewal doesn't double-count.
  const recentPayment = await tx.subscriptionPayment.findFirst({
    where: { paypalSubscriptionId: resource.id, createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
  });
  if (!recentPayment) {
    await tx.subscriptionPayment.create({
      data: {
        companyId: company.id,
        paypalSaleId: `renewal-${resource.id}-${Date.now()}`,
        paypalSubscriptionId: resource.id,
        amount: 0,
        currency: "USD",
        status: "COMPLETED",
      },
    });
  }

  await logActivity(tx, {
    companyId: company.id,
    type: ActivityType.PAYMENT_RECEIVED,
    message: `Subscription ${resource.id} renewed.`,
    metadata: { subscriptionId: resource.id },
  });
}

async function handleSubscriptionSuspended(tx: Prisma.TransactionClient, resource: SubscriptionResource): Promise<void> {
  const company = await findCompanyBySubscriptionId(tx, resource.id);
  if (!company) {
    console.error(`[paypal-webhook] BILLING.SUBSCRIPTION.SUSPENDED for unknown subscription ${resource.id}.`);
    return;
  }
  await tx.company.update({ where: { id: company.id }, data: { subscriptionStatus: SubscriptionStatus.PAST_DUE } });
  await logActivity(tx, {
    companyId: company.id,
    type: ActivityType.PAYMENT_FAILED,
    message: `Subscription ${resource.id} suspended by PayPal.`,
    metadata: { subscriptionId: resource.id },
  });
}

async function handleSubscriptionExpired(tx: Prisma.TransactionClient, resource: SubscriptionResource): Promise<void> {
  const company = await findCompanyBySubscriptionId(tx, resource.id);
  if (!company) {
    console.error(`[paypal-webhook] BILLING.SUBSCRIPTION.EXPIRED for unknown subscription ${resource.id}.`);
    return;
  }
  await tx.company.update({
    where: { id: company.id },
    data: { subscriptionStatus: SubscriptionStatus.EXPIRED, subscriptionPlanCode: SubscriptionPlanCode.FREE },
  });
  await logActivity(tx, {
    companyId: company.id,
    type: ActivityType.SUBSCRIPTION_CANCELED,
    message: `Subscription ${resource.id} expired; company downgraded to FREE.`,
    metadata: { subscriptionId: resource.id },
  });
}

export async function dispatchPayPalWebhookEvent(tx: Prisma.TransactionClient, eventType: string, resource: unknown): Promise<void> {
  switch (eventType) {
    case "BILLING.SUBSCRIPTION.CREATED":
      return handleSubscriptionCreated(tx, resource as SubscriptionResource);
    case "BILLING.SUBSCRIPTION.ACTIVATED":
      return handleSubscriptionActivated(tx, resource as SubscriptionResource);
    case "PAYMENT.SALE.COMPLETED":
      return handlePaymentSaleCompleted(tx, resource as SaleResource);
    case "PAYMENT.SALE.DENIED":
      return handlePaymentSaleDenied(tx, resource as SaleResource);
    case "BILLING.SUBSCRIPTION.RENEWED":
      return handleSubscriptionRenewed(tx, resource as SubscriptionResource);
    case "BILLING.SUBSCRIPTION.CANCELLED":
      return handleSubscriptionCancelled(tx, resource as SubscriptionResource);
    case "BILLING.SUBSCRIPTION.SUSPENDED":
      return handleSubscriptionSuspended(tx, resource as SubscriptionResource);
    case "BILLING.SUBSCRIPTION.EXPIRED":
      return handleSubscriptionExpired(tx, resource as SubscriptionResource);
    default:
      console.warn(`[paypal-webhook] Unhandled event type: ${eventType}`);
  }
}
