import Stripe from "stripe";
import { prisma } from "../prisma";
import { getStripeClient } from "./client";
import type { Company, User } from "../../generated/prisma/client";

async function createStripeCustomer(stripe: Stripe, company: Company, user: User): Promise<string> {
  const customer = await stripe.customers.create({
    email: user.email,
    name: user.name,
    metadata: { companyId: company.id, userId: user.id },
  });

  await prisma.company.update({
    where: { id: company.id },
    data: { stripeCustomerId: customer.id },
  });

  return customer.id;
}

// Stripe Customers are first-class and reusable across Checkout Sessions — unlike PayPal
// (which never tracked a persistent customer object), we create one per company on first
// checkout and reuse it forever after, so re-checkout following a cancellation never
// fragments into a second Customer record.
export async function getOrCreateStripeCustomer(company: Company, user: User): Promise<string> {
  const stripe = getStripeClient();

  if (company.stripeCustomerId) {
    // A stripeCustomerId can point at a Customer that no longer exists in the *current*
    // Stripe account — e.g. it was created in test mode and the app is now running against
    // live mode (or vice versa), or the account was recreated. Stripe scopes Customer ids to
    // a single account+mode, so an id from another one always 404s as "resource_missing."
    // Verify it still resolves here rather than trusting the stored id blindly, so switching
    // between test/live environments self-heals instead of hard-failing checkout.
    try {
      const existing = await stripe.customers.retrieve(company.stripeCustomerId);
      if (!existing.deleted) {
        return company.stripeCustomerId;
      }
      console.warn(
        `[stripe-customers] Stored Stripe customer ${company.stripeCustomerId} for company ${company.id} is deleted; creating a replacement.`,
      );
    } catch (err) {
      if (err instanceof Stripe.errors.StripeInvalidRequestError && err.code === "resource_missing") {
        console.warn(
          `[stripe-customers] Stored Stripe customer ${company.stripeCustomerId} for company ${company.id} not found in current Stripe account (likely a test/live mode mismatch); creating a replacement.`,
        );
      } else {
        throw err;
      }
    }
  }

  return createStripeCustomer(stripe, company, user);
}
