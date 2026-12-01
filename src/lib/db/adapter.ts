import { PrismaNeon } from "@prisma/adapter-neon";

export function createPrismaAdapter() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL must be set to connect Prisma to Neon.");
  }
  return new PrismaNeon({ connectionString, connectionTimeoutMillis: 15_000 });
}
