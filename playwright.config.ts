import { defineConfig } from "@playwright/test";
import { getTestDatabaseUrl } from "./tests/support/test-database";

const PORT = 3211;
const testDatabaseUrl = getTestDatabaseUrl();

/**
 * Testes end-to-end: sobem a aplicação de verdade (build de produção) apontando para o banco de TESTES
 * e usam o Google Chrome instalado na máquina, então não é preciso baixar navegadores.
 */
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1, // todos os testes compartilham o mesmo banco
  timeout: 30_000,
  expect: { timeout: 7_000 },
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    channel: "chrome",
    locale: "pt-BR",
    // O trace só é gravado quando um teste falha e é refeito (retry), para não encher o disco.
    trace: "on-first-retry",
  },
  retries: 0,
  webServer: {
    command: `npm run build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    timeout: 300_000,
    reuseExistingServer: false,
    // DIRECT_URL também aponta para o banco de testes: o build roda as migrações nele, nunca em outro banco.
    env: { DATABASE_URL: testDatabaseUrl, DIRECT_URL: testDatabaseUrl },
  },
});
