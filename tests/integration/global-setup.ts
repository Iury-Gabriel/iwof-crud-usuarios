import { execSync } from "node:child_process";
import { getTestDatabaseUrl } from "../support/test-database";

/** Antes de todos os testes de integração, deixa o banco de testes com as migrações em dia. */
export default function setup() {
  const testUrl = getTestDatabaseUrl();
  execSync("npx prisma migrate deploy", {
    stdio: "pipe",
    // DIRECT_URL também é apontada para o banco de testes, para a migração nunca atingir outro banco.
    env: { ...process.env, DATABASE_URL: testUrl, DIRECT_URL: testUrl },
  });
}
