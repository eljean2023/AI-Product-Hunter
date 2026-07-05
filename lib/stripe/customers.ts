import { prisma } from "../prisma";
import { getStripeClient } from "./client";
import type { Company, User } from "../../generated/prisma/client";

// Stripe Customers are first-class and reusable across Checkout Sessions — unlike PayPal
// (which never tracked a persistent customer object), we create one per company on first
// checkout and reuse it forever after, so re-checkout following a cancellation never
// fragments into a second Customer record.
export async function getOrCreateStripeCustomer(company: Company, user: User): Promise<string> {
  if (company.stripeCustomerId) {
    return company.stripeCustomerId;
  }

  const stripe = getStripeClient();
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
