import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { insertUsers } from "../support/test-database";
import { ANA, BRUNO, CARLA, expect, expectToast, test } from "./fixtures";

/** Roda o axe (verificador de acessibilidade) e exige zero violações. */
async function expectNoA11yViolations(page: Page) {
  // Espera as animações de entrada terminarem: no meio de um fade, o contraste medido seria falso.
  await page.waitForFunction(() =>
    document.getAnimations().every((animation) => animation.playState === "finished"),
  );
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  const summary = results.violations.map(
    (violation) => `${violation.id}: ${violation.nodes.map((node) => node.target).join(" | ")}`,
  );
  expect(summary).toEqual([]);
}

test.describe("acessibilidade (axe, WCAG 2.1 AA)", () => {
  test("lista com usuários", async ({ page }) => {
    await insertUsers([ANA, BRUNO, CARLA]);
    await page.goto("/");
    await expect(page.getByRole("table")).toBeVisible();
    await expectNoA11yViolations(page);
  });

  test("estado vazio", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Nenhum usuário cadastrado ainda")).toBeVisible();
    await expectNoA11yViolations(page);
  });

  test("formulário limpo e com erros", async ({ page }) => {
    await page.goto("/users/new");
    await expectNoA11yViolations(page);

    await page.getByRole("button", { name: "Cadastrar" }).click();
    await expect(page.getByText("Informe o nome.")).toBeVisible();
    await expectNoA11yViolations(page);
  });

  test("diálogo de confirmação aberto", async ({ page }) => {
    await insertUsers([ANA]);
    await page.goto("/");
    await page.getByRole("button", { name: "Remover Ana Souza" }).click();
    await expect(page.getByRole("alertdialog")).toBeVisible();
    await expectNoA11yViolations(page);
  });

  test("tela de edição", async ({ page }) => {
    await insertUsers([ANA]);
    await page.goto("/");
    await page.getByRole("link", { name: "Editar Ana Souza" }).click();
    await expect(page.getByLabel("Nome")).toBeVisible();
    await expectNoA11yViolations(page);
  });

  test("dá para cadastrar um usuário só com o teclado", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab"); // link "pular para o conteúdo"
    await expect(page.getByRole("link", { name: "Pular para o conteúdo" })).toBeFocused();

    await page.getByRole("link", { name: "Cadastrar o primeiro usuário" }).focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/users\/new/);

    await page.getByLabel("Nome").focus();
    await page.keyboard.type(ANA.name);
    await page.keyboard.press("Tab");
    await page.keyboard.type(ANA.email);
    await page.keyboard.press("Enter");

    await expect(page.getByRole("row", { name: new RegExp(ANA.email) })).toBeVisible();
  });
});

test.describe("responsivo", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("no celular não há rolagem horizontal e as ações cabem na tela", async ({ page }) => {
    await insertUsers([ANA, BRUNO]);
    await page.goto("/");
    await expect(page.getByRole("link", { name: "Editar Ana Souza" })).toBeVisible();

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);

    const edit = await page.getByRole("link", { name: "Editar Ana Souza" }).boundingBox();
    const remove = await page.getByRole("button", { name: "Remover Ana Souza" }).boundingBox();
    expect(edit!.x + edit!.width).toBeLessThanOrEqual(375);
    expect(remove!.x + remove!.width).toBeLessThanOrEqual(375);
  });

  test("os botões têm área de toque de pelo menos 40px de altura", async ({ page }) => {
    await insertUsers([ANA]);
    await page.goto("/");
    const box = await page.getByRole("button", { name: "Remover Ana Souza" }).boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(39.5); // 40px, com folga para arredondamento de subpixel
  });

  test("o formulário funciona no celular e a prévia vem primeiro", async ({ page }) => {
    await page.goto("/users/new");
    const previewY = (await page.getByTestId("user-preview").boundingBox())!.y;
    const formY = (await page.locator("form").boundingBox())!.y;
    expect(previewY).toBeLessThan(formY);

    await page.getByLabel("Nome").fill(ANA.name);
    await page.getByLabel("E-mail").fill(ANA.email);
    await page.getByRole("button", { name: "Cadastrar" }).click();
    await expectToast(page, "Usuário cadastrado com sucesso.");
  });
});
