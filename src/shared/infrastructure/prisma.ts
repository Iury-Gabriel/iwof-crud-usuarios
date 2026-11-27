import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("A variável de ambiente DATABASE_URL não está definida. Veja o .env.example.");
  }
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

/** Uma única conexão compartilhada. Em desenvolvimento fica em `globalThis` para sobreviver ao hot reload. */
export function getPrisma(): PrismaClient {
  globalForPrisma.prisma ??= createPrismaClient();
  return globalForPrisma.prisma;
}
