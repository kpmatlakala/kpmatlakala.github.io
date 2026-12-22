import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@/generated/prisma/client";

type PrismaGlobal = typeof globalThis & {
  portfolioPrisma?: PrismaClient;
};

const globalForPrisma = globalThis as PrismaGlobal;

export function getDatabase(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL must be set to use Neon Postgres");
  }

  if (!globalForPrisma.portfolioPrisma) {
    const adapter = new PrismaNeon({ connectionString });
    globalForPrisma.portfolioPrisma = new PrismaClient({ adapter });
  }
  return globalForPrisma.portfolioPrisma;
}
