import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set.");
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString, connectionTimeoutMillis: 15_000 }),
  });
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

// Created on first use so the build does not need a database.
export function db() {
  return (globalForPrisma.prisma ??= createClient());
}
