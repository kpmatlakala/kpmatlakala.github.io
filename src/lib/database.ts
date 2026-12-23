import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

type PrismaGlobal = typeof globalThis & {
  portfolioPrisma?: PrismaClient;
};

const globalForPrisma = globalThis as PrismaGlobal;

export function getDatabase(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL must be set to use PostgreSQL");
  }

  if (!globalForPrisma.portfolioPrisma) {
    const adapter = new PrismaPg({ connectionString, max: 5 });
    globalForPrisma.portfolioPrisma = new PrismaClient({ adapter });
  }
  return globalForPrisma.portfolioPrisma;
}
