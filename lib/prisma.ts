import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// idleTimeoutMillis proactively recycles idle pool connections instead of holding
// them indefinitely — without it, a connection the DB server has already dropped
// (common against the local `prisma dev` proxy) gets reused and fails with
// "Connection terminated unexpectedly" / P1017.
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
  max: 1,
  idleTimeoutMillis: 0,
});

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
