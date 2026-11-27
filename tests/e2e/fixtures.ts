import { expect, test as base, type Page } from "@playwright/test";
import { clearUsers } from "../support/test-database";

/** Espera o React assumir o controle da página (a aplicação marca o `<html>` quando isso acontece). */
async function waitForHydration(page: Page) {
  await page.waitForSelector("html[data-hydrated]", { state: "attached" });
}

/**
 * Todo teste começa com o banco de testes vazio, e toda navegação espera a hidratação.
 * Sem isso, o que o teste digita logo depois de carregar a página pode ser sobrescrito pelo React,
 * o que uma pessoa de verdade nunca consegue fazer (é rápido demais).
 */
export const test = base.extend<{ cleanDatabase: void }>({
  cleanDatabase: [
    async ({}, provide) => {
      await clearUsers();
      await provide();
    },
    { auto: true },
  ],
  page: async ({ page }, provide) => {
    const goto = page.goto.bind(page);
    const reload = page.reload.bind(page);

    page.goto = async (url, options) => {
      const response = await goto(url, options);
      await waitForHydration(page);
      return response;
    };
    page.reload = async (options) => {
      const response = await reload(options);
      await waitForHydration(page);
      return response;
    };

    await provide(page);
  },
});

export { expect };

/** Espera um aviso (toast do Sonner) com o texto dado aparecer na tela. */
export const expectToast = (page: Page, text: string) =>
  expect(page.locator("[data-sonner-toast]").filter({ hasText: text }).first()).toBeVisible();

/** Alertas da aplicação. O Next.js tem o próprio `role="alert"` (anunciador de rotas), que é ignorado aqui. */
export const alert = (page: Page) => page.locator('[role="alert"]:not(#__next-route-announcer__)');

export const ANA = { name: "Ana Souza", email: "ana.souza@exemplo.com" };
export const BRUNO = { name: "Bruno Lima", email: "bruno.lima@exemplo.com" };
export const CARLA = { name: "Carla Mendes", email: "carla.mendes@exemplo.com" };
