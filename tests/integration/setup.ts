import { afterAll, beforeEach } from "vitest";
import { getPrisma } from "@/shared/infrastructure/prisma";
import { clearUsers, getTestDatabaseUrl } from "../support/test-database";

// A aplicação lê DATABASE_URL; nos testes ela aponta para o banco de testes.
process.env.DATABASE_URL = getTestDatabaseUrl();

beforeEach(async () => {
  await clearUsers();
});

afterAll(async () => {
  await getPrisma().$disconnect();
});
