import { expect, test as base, type Page } from "@playwright/test";
import { clearUsers } from "../support/test-database";

/** Alertas da aplicação. O Next.js tem o próprio `role="alert"` (anunciador de rotas), que é ignorado aqui. */
export const alert = (page: Page) => page.locator('[role="alert"]:not(#__next-route-announcer__)');

/** Todo teste começa com o banco de testes vazio. */
export const test = base.extend<{ cleanDatabase: void }>({
  cleanDatabase: [
    async ({}, use) => {
      await clearUsers();
      await use();
    },
    { auto: true },
  ],
});

export { expect };

export const ANA = { name: "Ana Souza", email: "ana.souza@exemplo.com" };
export const BRUNO = { name: "Bruno Lima", email: "bruno.lima@exemplo.com" };
export const CARLA = { name: "Carla Mendes", email: "carla.mendes@exemplo.com" };
