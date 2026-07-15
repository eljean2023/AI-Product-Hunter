import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// idleTimeoutMillis proactively recycles idle pool connections instead of holding
// them indefinitely — without it, a connection the DB server has already dropped
// (common against the local `prisma dev` proxy) gets reused and fails with
// "Connection terminated unexpectedly" / P1017.
//
// max was 1 for a long time, which silently defeated every Promise.all() in the codebase
// (dashboard/page.tsx, dashboard/layout.tsx) — concurrent queries just queued behind the single
// connection instead of actually running in parallel. Raised to 5: DATABASE_URL points at Neon's
// pooler endpoint (`-pooler...`), built to absorb far more concurrent client connections than
// this; $transaction blocks (Stripe webhook, registration, lead actions, etc.) are unaffected
// since Postgres/Prisma always isolates a transaction to its own connection regardless of pool
// size — a bigger pool only means those transactions stop queueing behind unrelated reads.
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  idleTimeoutMillis: 0,
});

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
