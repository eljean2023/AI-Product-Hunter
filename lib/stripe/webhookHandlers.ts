import type Stripe from "stripe";
import { ActivityType, Prisma, SubscriptionPlanCode, SubscriptionStatus, UserRole } from "../../generated/prisma/client";
import { getStripeClient } from "./client";
import { resolveCustomerFromSubscription } from "./resolveCustomer";
import type { PlatformEventInput } from "../platform-events/types";

const VALID_PLAN_CODES = new Set(Object.values(SubscriptionPlanCode));

interface StripeMetadataShape {
  userId?: string;
  companyId?: string;
  selectedPlan?: string;
}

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

function customerIdOf(customer: string | Stripe.Customer | Stripe.DeletedCustomer | null): string | null {
  if (!customer) return null;
  return typeof customer === "string" ? customer : customer.id;
}

async function findCompanyBySubscriptionId(tx: Prisma.TransactionClient, subscriptionId: string | null | undefined) {
  if (!subscriptionId) return null;
  return tx.company.findFirst({ where: { stripeSubscriptionId: subscriptionId } });
}

async function handleCheckoutSessionCompleted(
  tx: Prisma.TransactionClient,
  session: Stripe.Checkout.Session,
): Promise<PlatformEventInput[]> {
  const metadata = (session.metadata ?? {}) as StripeMetadataShape;
  const stripeCustomerId = customerIdOf(session.customer);
  const resolved = await resolveCustomerFromSubscription(tx, { metadata, stripeCustomerId });

  if (!resolved) {
    console.error(`[stripe-webhook] Could not resolve customer for checkout session ${session.id}.`);
    await logActivity(tx, {
      type: ActivityType.SUBSCRIPTION_PROVISIONED,
      message: `Could not resolve customer for checkout session ${session.id}; provisioning skipped.`,
      metadata: { sessionId: session.id },
    });
    return [];
  }

  const company = await tx.company.findUnique({ where: { id: resolved.companyId } });
  if (!company) {
    console.error(`[stripe-webhook] Resolved companyId ${resolved.companyId} has no matching Company row; provisioning skipped.`);
    return [];
  }
  // Captured before subscriptionStatus is overwritten below — this is what tells apart a trial
  // converting to paid from a fresh signup or a lapsed customer resubscribing.
  const wasOnTrial = company.subscriptionStatus === SubscriptionStatus.TRIAL;

  // DEMO and USER become ADMIN on their first paid subscription. ADMIN/SUPER_ADMIN untouched.
  if (resolved.role === UserRole.DEMO || resolved.role === UserRole.USER) {
    await tx.user.update({ where: { id: resolved.userId }, data: { role: UserRole.ADMIN } });
  }

  const planCode =
    resolved.selectedPlan && VALID_PLAN_CODES.has(resolved.selectedPlan as SubscriptionPlanCode)
      ? (resolved.selectedPlan as SubscriptionPlanCode)
      : undefined;
  if (!planCode) {
    console.warn(`[stripe-webhook] Unrecognized selectedPlan "${resolved.selectedPlan}" on checkout session ${session.id}; leaving plan code unchanged.`);
  }

  // Checkout Session webhook payloads deliver `subscription` as a bare id, not the expanded
  // object (expand only applies to the direct synchronous API response at creation time) —
  // fetch the full Subscription so its item's current_period_end is available.
  let subscription: Stripe.Subscription;
  if (typeof session.subscription === "string") {
    subscription = await getStripeClient().subscriptions.retrieve(session.subscription);
  } else if (session.subscription) {
    subscription = session.subscription;
  } else {
    console.error(`[stripe-webhook] Checkout session ${session.id} completed with no subscription attached.`);
    return [];
  }

  const item = subscription.items.data[0];
  const currentPeriodEnd = item ? new Date(item.current_period_end * 1000) : addOneMonth(new Date());
  // session.currency is the currency actually charged on this Checkout Session — the same
  // field subscriptionPayment.currency below is sourced from — so it takes priority over
  // subscription.currency here too. Without this, the two rows could disagree (seen in
  // production: a company billed in MXN per its SubscriptionPayment row ended up with
  // Company.currency = USD) whenever subscription.currency/item.price.currency resolve
  // differently than the session that was actually paid. Fallbacks stay for the rare case
  // session.currency is unset.
  const currency = (session.currency ?? subscription.currency ?? item?.price.currency ?? "usd").toUpperCase();

  await tx.company.update({
    where: { id: company.id },
    data: {
      ...(planCode ? { subscriptionPlanCode: planCode } : {}),
      subscriptionStatus: SubscriptionStatus.ACTIVE,
      stripeCustomerId: stripeCustomerId ?? company.stripeCustomerId,
      stripeSubscriptionId: subscription.id,
      subscriptionStartedAt: company.subscriptionStartedAt ?? new Date(),
      currentPeriodEnd,
      lastPaymentAt: new Date(),
      currency,
    },
  });

  // The combined setup-fee + first-month charge, recorded once per subscription.
  const existingPayment = await tx.subscriptionPayment.findFirst({ where: { stripeSubscriptionId: subscription.id } });
  if (!existingPayment) {
    await tx.subscriptionPayment.create({
      data: {
        companyId: company.id,
        stripePaymentId: `checkout-${session.id}`,
        stripeSubscriptionId: subscription.id,
        amount: session.amount_total != null ? session.amount_total / 100 : 0,
        currency: (session.currency ?? "usd").toUpperCase(),
        status: "COMPLETED",
      },
    });
  }

  await logActivity(tx, {
    companyId: company.id,
    type: ActivityType.SUBSCRIPTION_PROVISIONED,
    message: `Checkout session ${session.id} completed for company ${company.id}.`,
    metadata: { sessionId: session.id, subscriptionId: subscription.id, planCode },
  });
  await logActivity(tx, {
    companyId: company.id,
    type: ActivityType.SUBSCRIPTION_ACTIVATED,
    message: `Subscription ${subscription.id} activated.`,
    metadata: { subscriptionId: subscription.id },
  });

  const newPlan = planCode ? await tx.subscriptionPlan.findUnique({ where: { code: planCode } }) : null;
  const planName = newPlan?.name ?? planCode ?? "Unknown";
  const mrrDelta = newPlan?.monthlyPrice.toString() ?? "0";

  return [
    {
      type: wasOnTrial ? "TRIAL_CONVERTED_TO_PAID" : "SUBSCRIPTION_PURCHASED",
      companyId: company.id,
      metadata: { companyName: company.name, planName, mrrDelta },
    },
  ];
}

// Fires almost simultaneously with checkout.session.completed for Checkout-created
// subscriptions, which already does the full activation above — kept as a real (if minimal)
// handler so any future non-Checkout subscription-creation path isn't silently unprovisioned.
async function handleSubscriptionCreated(tx: Prisma.TransactionClient, subscription: Stripe.Subscription): Promise<PlatformEventInput[]> {
  const metadata = (subscription.metadata ?? {}) as StripeMetadataShape;
  const stripeCustomerId = customerIdOf(subscription.customer);
  const resolved = await resolveCustomerFromSubscription(tx, { metadata, stripeCustomerId });

  await logActivity(tx, {
    companyId: resolved?.companyId,
    type: ActivityType.SUBSCRIPTION_PROVISIONED,
    message: `Stripe subscription ${subscription.id} created.`,
    metadata: { subscriptionId: subscription.id },
  });
  // No platform event here: checkout.session.completed (handled above) already emits
  // SUBSCRIPTION_PURCHASED/TRIAL_CONVERTED_TO_PAID for Checkout-created subscriptions, and this
  // event fires almost simultaneously for the same one — see the comment on this function.
  return [];
}

// Single event covering what PayPal split across RENEWED/CANCELLED/SUSPENDED. Derives the
// transition from the subscription's authoritative current state compared against what's
// already stored on Company, rather than event.previous_attributes (Stripe's per-event diff
// is shallow and, as of this API version, current_period_end lives on the subscription item,
// not the subscription itself, so a top-level previous_attributes diff wouldn't reflect it).
async function handleSubscriptionUpdated(tx: Prisma.TransactionClient, subscription: Stripe.Subscription): Promise<PlatformEventInput[]> {
  const company = await findCompanyBySubscriptionId(tx, subscription.id);
  if (!company) {
    console.error(`[stripe-webhook] customer.subscription.updated for unknown subscription ${subscription.id}.`);
    return [];
  }

  if (subscription.status === "past_due" || subscription.status === "unpaid" || subscription.status === "incomplete_expired") {
    await tx.company.update({ where: { id: company.id }, data: { subscriptionStatus: SubscriptionStatus.PAST_DUE } });
    await logActivity(tx, {
      companyId: company.id,
      type: ActivityType.PAYMENT_FAILED,
      message: `Subscription ${subscription.id} is now ${subscription.status}.`,
      metadata: { subscriptionId: subscription.id },
    });
    // Not emitted here to avoid duplicate PAYMENT_FAILED alerts: Stripe typically fires
    // invoice.payment_failed (handled below in handleInvoicePaymentFailed) for the same failure.
    return [];
  }

  if (subscription.status !== "active") {
    console.warn(`[stripe-webhook] customer.subscription.updated for ${subscription.id} with unhandled status ${subscription.status}; no-op.`);
    return [];
  }

  const item = subscription.items.data[0];
  const newPeriodEnd = item ? new Date(item.current_period_end * 1000) : null;
  // Self-heals Company.currency for subscriptions that predate that column, in addition to
  // keeping it current — Stripe subscriptions never change currency mid-life, so this is
  // idempotent with what checkout.session.completed already wrote.
  const currency = (subscription.currency ?? item?.price.currency ?? "usd").toUpperCase();

  if (subscription.cancel_at_period_end) {
    if (company.subscriptionStatus !== SubscriptionStatus.CANCELED) {
      await tx.company.update({ where: { id: company.id }, data: { subscriptionStatus: SubscriptionStatus.CANCELED, canceledAt: new Date() } });
      await logActivity(tx, {
        companyId: company.id,
        type: ActivityType.SUBSCRIPTION_CANCELED,
        message: `Subscription ${subscription.id} canceled; access continues until ${(newPeriodEnd ?? company.currentPeriodEnd)?.toISOString() ?? "the current period ends"}.`,
        metadata: { subscriptionId: subscription.id },
      });
    }
    return [];
  }

  const periodAdvanced = !!newPeriodEnd && (!company.currentPeriodEnd || newPeriodEnd.getTime() > company.currentPeriodEnd.getTime());

  if (periodAdvanced) {
    await tx.company.update({
      where: { id: company.id },
      data: { currentPeriodEnd: newPeriodEnd!, lastPaymentAt: new Date(), subscriptionStatus: SubscriptionStatus.ACTIVE, currency },
    });

    // Dedup guards against duplicate webhook delivery — there's no separate "payment
    // succeeded" event in scope to source a real amount from, so this is the only writer
    // for renewal payment rows.
    const recentPayment = await tx.subscriptionPayment.findFirst({
      where: { stripeSubscriptionId: subscription.id, createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
    });
    const amount = item?.price.unit_amount != null ? item.price.unit_amount / 100 : 0;
    if (!recentPayment) {
      await tx.subscriptionPayment.create({
        data: {
          companyId: company.id,
          stripePaymentId: `renewal-${subscription.id}-${Date.now()}`,
          stripeSubscriptionId: subscription.id,
          amount,
          currency,
          status: "COMPLETED",
        },
      });
    }

    await logActivity(tx, {
      companyId: company.id,
      type: ActivityType.PAYMENT_RECEIVED,
      message: `Subscription ${subscription.id} renewed.`,
      metadata: { subscriptionId: subscription.id },
    });

    const plan = await tx.subscriptionPlan.findUnique({ where: { code: company.subscriptionPlanCode } });
    return [
      { type: "SUBSCRIPTION_RENEWED", companyId: company.id, metadata: { companyName: company.name, planName: plan?.name ?? company.subscriptionPlanCode } },
      { type: "PAYMENT_SUCCEEDED", companyId: company.id, metadata: { companyName: company.name, amount } },
    ];
  }

  // No period advance and not pending cancellation: if the company wasn't already ACTIVE,
  // this is a reactivation (self-service undo or admin clearing pause_collection).
  if (company.subscriptionStatus !== SubscriptionStatus.ACTIVE) {
    await tx.company.update({ where: { id: company.id }, data: { subscriptionStatus: SubscriptionStatus.ACTIVE } });
    await logActivity(tx, {
      companyId: company.id,
      type: ActivityType.SUBSCRIPTION_ACTIVATED,
      message: `Subscription ${subscription.id} reactivated.`,
      metadata: { subscriptionId: subscription.id },
    });
  }
  // Otherwise this is a benign update (e.g. a metadata edit) with nothing to change.
  return [];
}

// The authoritative "actually over" signal — fires the moment Stripe finally tears down the
// subscription (immediate cancel or cancel_at_period_end elapsing). Mirrors PayPal's EXPIRED
// handler; lib/subscriptions/lifecycle.ts's lazy ensureGracePeriodExpired() remains a
// harmless redundant safety net for the window before this webhook arrives.
async function handleSubscriptionDeleted(tx: Prisma.TransactionClient, subscription: Stripe.Subscription): Promise<PlatformEventInput[]> {
  const company = await findCompanyBySubscriptionId(tx, subscription.id);
  if (!company) {
    console.error(`[stripe-webhook] customer.subscription.deleted for unknown subscription ${subscription.id}.`);
    return [];
  }

  await tx.company.update({
    where: { id: company.id },
    data: { subscriptionStatus: SubscriptionStatus.EXPIRED, subscriptionPlanCode: SubscriptionPlanCode.FREE },
  });
  await logActivity(tx, {
    companyId: company.id,
    type: ActivityType.SUBSCRIPTION_CANCELED,
    message: `Subscription ${subscription.id} ended; company downgraded to FREE.`,
    metadata: { subscriptionId: subscription.id },
  });

  return [{ type: "SUBSCRIPTION_CANCELED", companyId: company.id, metadata: { companyName: company.name } }];
}

async function handleInvoicePaymentFailed(tx: Prisma.TransactionClient, invoice: Stripe.Invoice): Promise<PlatformEventInput[]> {
  const subscriptionRef = invoice.parent?.subscription_details?.subscription;
  const subscriptionId = typeof subscriptionRef === "string" ? subscriptionRef : subscriptionRef?.id;
  const company = await findCompanyBySubscriptionId(tx, subscriptionId);
  if (!company) {
    console.error(`[stripe-webhook] invoice.payment_failed for unknown subscription ${subscriptionId}.`);
    return [];
  }

  await tx.company.update({ where: { id: company.id }, data: { subscriptionStatus: SubscriptionStatus.PAST_DUE } });

  await tx.subscriptionPayment.upsert({
    where: { stripePaymentId: invoice.id },
    update: {},
    create: {
      companyId: company.id,
      stripePaymentId: invoice.id,
      stripeSubscriptionId: subscriptionId ?? null,
      amount: invoice.amount_due != null ? invoice.amount_due / 100 : 0,
      currency: (invoice.currency ?? "usd").toUpperCase(),
      status: "DENIED",
    },
  });

  await logActivity(tx, {
    companyId: company.id,
    type: ActivityType.PAYMENT_FAILED,
    message: `Payment failed for subscription ${subscriptionId}.`,
    metadata: { invoiceId: invoice.id },
  });

  return [{ type: "PAYMENT_FAILED", companyId: company.id, metadata: { companyName: company.name } }];
}

// Exposed separately so the billing return page can re-run the exact same activation logic
// the checkout.session.completed webhook uses, without waiting on webhook delivery (the
// webhook event, if it arrives shortly after, just re-applies the same idempotent update).
// Note: intentionally does not consume the returned PlatformEventInput[] — this has no live
// caller today (grepped: zero references), and if one is added later, platform-event emission
// should stay sourced from the webhook path in dispatchStripeWebhookEvent below, which has real
// idempotency (keyed on Stripe event.id in route.ts) to guard against double-emitting.
export async function activateFromCheckoutSession(
  tx: Prisma.TransactionClient,
  session: Stripe.Checkout.Session,
): Promise<PlatformEventInput[]> {
  return handleCheckoutSessionCompleted(tx, session);
}

// Returns the platform events each handler determined should fire — the caller (route.ts) must
// emit them only after its enclosing prisma.$transaction has committed, never from inside it.
export async function dispatchStripeWebhookEvent(tx: Prisma.TransactionClient, event: Stripe.Event): Promise<PlatformEventInput[]> {
  switch (event.type) {
    case "checkout.session.completed":
      return handleCheckoutSessionCompleted(tx, event.data.object);
    case "customer.subscription.created":
      return handleSubscriptionCreated(tx, event.data.object);
    case "customer.subscription.updated":
      return handleSubscriptionUpdated(tx, event.data.object);
    case "customer.subscription.deleted":
      return handleSubscriptionDeleted(tx, event.data.object);
    case "invoice.payment_failed":
      return handleInvoicePaymentFailed(tx, event.data.object);
    default:
      console.warn(`[stripe-webhook] Unhandled event type: ${event.type}`);
      return [];
  }
}
