import { insertUsers } from "../support/test-database";
import { alert, ANA, BRUNO, CARLA, expect, expectToast, test } from "./fixtures";

test.describe("cadastro", () => {
  test("do estado vazio ao primeiro usuário, com mensagem de sucesso", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Nenhum usuário cadastrado ainda")).toBeVisible();

    await page.getByRole("link", { name: "Cadastrar o primeiro usuário" }).click();
    await page.getByLabel("Nome").fill(ANA.name);
    await page.getByLabel("E-mail").fill(ANA.email);
    await page.getByRole("button", { name: "Cadastrar" }).click();

    await expect(page).toHaveURL("/");
    await expectToast(page, "Usuário cadastrado com sucesso.");
    await expect(page.getByRole("row", { name: new RegExp(ANA.email) })).toBeVisible();
    await expect(page.getByText("1 pessoa cadastrada")).toBeVisible();
  });

  test("o usuário continua lá depois de recarregar (persistência real no PostgreSQL)", async ({ page }) => {
    await page.goto("/users/new");
    await page.getByLabel("Nome").fill(ANA.name);
    await page.getByLabel("E-mail").fill(ANA.email);
    await page.getByRole("button", { name: "Cadastrar" }).click();
    await expectToast(page, "Usuário cadastrado com sucesso.");

    await page.reload();

    await expect(page.getByRole("row", { name: new RegExp(ANA.email) })).toBeVisible();
  });

  test("e-mail repetido mostra o erro no campo e deixa corrigir", async ({ page }) => {
    await insertUsers([ANA]);
    await page.goto("/users/new");

    await page.getByLabel("Nome").fill("Outra Ana");
    await page.getByLabel("E-mail").fill(ANA.email);
    await page.getByRole("button", { name: "Cadastrar" }).click();

    await expect(alert(page)).toHaveText("Já existe um usuário com este e-mail.");
    await expect(page.getByLabel("E-mail")).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByLabel("E-mail")).toBeFocused();

    await page.getByLabel("E-mail").fill("outra.ana@exemplo.com");
    await page.getByRole("button", { name: "Cadastrar" }).click();
    await expectToast(page, "Usuário cadastrado com sucesso.");
  });
});

test.describe("máscaras e validação do formulário", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/users/new");
  });

  test("o nome só aceita letras, e o contador acompanha", async ({ page }) => {
    await page.getByLabel("Nome").pressSequentially("An4a S0uza!");
    await expect(page.getByLabel("Nome")).toHaveValue("Ana Suza");
    await expect(page.getByText("8/100")).toBeVisible();
  });

  test("o e-mail vira minúsculo e não aceita espaços", async ({ page }) => {
    await page.getByLabel("E-mail").pressSequentially("Maria @Exemplo.COM");
    await expect(page.getByLabel("E-mail")).toHaveValue("maria@exemplo.com");
  });

  test("o nome não passa de 100 caracteres, nem colando um texto enorme", async ({ page }) => {
    await page.getByLabel("Nome").fill("a".repeat(300));
    await expect(page.getByLabel("Nome")).toHaveValue("a".repeat(100));
    await expect(page.getByText("100/100")).toBeVisible();
  });

  test("mostra o erro exato do e-mail ao sair do campo e some quando corrige", async ({ page }) => {
    await page.getByLabel("E-mail").fill("maria");
    await page.getByLabel("E-mail").blur();
    await expect(page.getByText("Falta o @ no e-mail")).toBeVisible();

    await page.getByLabel("E-mail").fill("maria@exemplo");
    await expect(page.getByText("O domínio precisa de um ponto")).toBeVisible();

    await page.getByLabel("E-mail").fill("maria@exemplo.com");
    await expect(page.getByText("O domínio precisa de um ponto")).toBeHidden();
    await expect(page.getByLabel("E-mail")).not.toHaveAttribute("aria-invalid", "true");
  });

  test("enviar vazio mostra todos os erros e leva o foco ao primeiro campo", async ({ page }) => {
    await page.getByRole("button", { name: "Cadastrar" }).click();

    await expect(page.getByText("Informe o nome.")).toBeVisible();
    await expect(page.getByText("Informe o e-mail.")).toBeVisible();
    await expect(page.getByLabel("Nome")).toBeFocused();
  });

  test("a prévia acompanha o que a pessoa digita", async ({ page }) => {
    await page.getByLabel("Nome").fill("Maria Silva");
    await page.getByLabel("E-mail").fill("maria@exemplo.com");

    const preview = page.getByTestId("user-preview");
    await expect(preview).toContainText("Maria Silva");
    await expect(preview).toContainText("maria@exemplo.com");
    await expect(preview).toContainText("MS");
  });
});

test.describe("edição", () => {
  test("edita um usuário e a mudança persiste", async ({ page }) => {
    await insertUsers([ANA, BRUNO]);
    await page.goto("/");

    await page.getByRole("link", { name: "Editar Ana Souza" }).click();
    await expect(page.getByLabel("Nome")).toHaveValue(ANA.name);
    await expect(page.getByLabel("E-mail")).toHaveValue(ANA.email);

    await page.getByLabel("Nome").fill("Ana Paula Souza");
    await page.getByRole("button", { name: "Salvar alterações" }).click();

    await expectToast(page, "Usuário atualizado com sucesso.");
    await page.reload();
    await expect(page.getByRole("row", { name: /Ana Paula Souza/ })).toBeVisible();
  });

  test("não deixa editar para o e-mail de outra pessoa", async ({ page }) => {
    await insertUsers([ANA, BRUNO]);
    await page.goto("/");
    await page.getByRole("link", { name: "Editar Bruno Lima" }).click();
    await expect(page.getByLabel("Nome")).toHaveValue(BRUNO.name); // o formulário carregou

    await page.getByLabel("E-mail").fill(ANA.email);
    await page.getByRole("button", { name: "Salvar alterações" }).click();

    await expect(alert(page)).toHaveText("Já existe um usuário com este e-mail.");
  });

  test("usuário que não existe mostra uma mensagem clara", async ({ page }) => {
    await page.goto("/users/00000000-0000-4000-8000-000000000000/edit");
    await expect(page.getByText("Usuário não encontrado")).toBeVisible();
    await page.getByRole("link", { name: "Voltar para a lista" }).click();
    await expect(page).toHaveURL("/");
  });

  test("id inválido na URL também cai em 'não encontrado'", async ({ page }) => {
    await page.goto("/users/qualquer-coisa/edit");
    await expect(page.getByText("Usuário não encontrado")).toBeVisible();
  });
});

test.describe("remoção", () => {
  test.beforeEach(async ({ page }) => {
    await insertUsers([ANA, BRUNO, CARLA]);
    await page.goto("/");
  });

  test("cancelar não remove ninguém", async ({ page }) => {
    await page.getByRole("button", { name: "Remover Ana Souza" }).click();
    await expect(page.getByRole("alertdialog")).toBeVisible();
    await page.getByRole("button", { name: "Cancelar" }).click();

    await expect(page.getByRole("alertdialog")).toBeHidden();
    await expect(page.getByText("3 pessoas cadastradas")).toBeVisible();
  });

  test("Esc fecha a confirmação e devolve o foco ao botão", async ({ page }) => {
    const removeButton = page.getByRole("button", { name: "Remover Ana Souza" });
    await removeButton.click();
    await page.keyboard.press("Escape");

    await expect(page.getByRole("alertdialog")).toBeHidden();
    await expect(removeButton).toBeFocused();
  });

  test("confirmar remove, avisa e continua removido depois de recarregar", async ({ page }) => {
    await page.getByRole("button", { name: "Remover Bruno Lima" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Remover" }).click();

    await expectToast(page, "Usuário Bruno Lima removido.");
    await expect(page.getByText("2 pessoas cadastradas")).toBeVisible();

    await page.reload();
    await expect(page.getByRole("row", { name: /Bruno Lima/ })).toHaveCount(0);
    await expect(page.getByRole("row", { name: /Ana Souza/ })).toBeVisible();
  });

  test("remover todos leva ao estado vazio", async ({ page }) => {
    for (const name of ["Ana Souza", "Bruno Lima", "Carla Mendes"]) {
      await page.getByRole("button", { name: `Remover ${name}` }).click();
      await page.getByRole("alertdialog").getByRole("button", { name: "Remover" }).click();
      await expect(page.getByRole("alertdialog")).toBeHidden();
    }
    await expect(page.getByText("Nenhum usuário cadastrado ainda")).toBeVisible();
  });

  test("se o usuário já foi removido em outra aba, avisa o erro e mantém a tela consistente", async ({
    page,
  }) => {
    // O id vem do link de edição, lido antes de abrir o diálogo (aberto, ele esconde o resto da página).
    const href = await page.getByRole("link", { name: "Editar Ana Souza" }).getAttribute("href");
    await page.getByRole("button", { name: "Remover Ana Souza" }).click();
    // outra aba remove a mesma pessoa antes da confirmação
    await page.request.delete(`/api/users/${href!.split("/")[2]}`);

    await page.getByRole("alertdialog").getByRole("button", { name: "Remover" }).click();

    await expectToast(page, "Usuário não encontrado");
    // A lista é buscada de novo e fica igual ao servidor: a Ana já não existe mais.
    await expect(page.getByRole("row", { name: /Ana Souza/ })).toHaveCount(0);
    await expect(page.getByRole("row", { name: /Bruno Lima/ })).toBeVisible();
  });
});

test.describe("busca", () => {
  test("filtra por nome ou e-mail, sem diferenciar acentos", async ({ page }) => {
    await insertUsers([ANA, BRUNO, { name: "José Antônio", email: "jose@exemplo.com" }]);
    await page.goto("/");

    await page.getByRole("searchbox", { name: "Buscar por nome ou e-mail" }).fill("jose");
    await expect(page.getByRole("row", { name: /José Antônio/ })).toBeVisible();
    await expect(page.getByRole("row", { name: /Ana Souza/ })).toHaveCount(0);

    await page.getByRole("searchbox").fill("bruno.lima@");
    await expect(page.getByRole("row", { name: /Bruno Lima/ })).toBeVisible();

    await page.getByRole("searchbox").fill("zzz");
    await expect(page.getByText("Nenhum resultado")).toBeVisible();
    await page.getByRole("button", { name: "Limpar busca" }).click();
    await expect(page.getByRole("row", { name: /Ana Souza/ })).toBeVisible();
  });
});

test.describe("falhas", () => {
  test("erro de rede ao listar mostra a mensagem e se recupera ao tentar de novo", async ({ page }) => {
    await page.route("**/api/users", (route) => route.abort("failed"));
    await insertUsers([ANA]);
    await page.goto("/");

    await expect(alert(page)).toContainText("Não foi possível conectar ao servidor");

    await page.unroute("**/api/users");
    await page.getByRole("button", { name: "Tentar novamente" }).click();
    await expect(page.getByRole("row", { name: /Ana Souza/ })).toBeVisible();
  });

  test("erro 500 do servidor aparece com mensagem amigável", async ({ page }) => {
    await page.route("**/api/users", (route) =>
      route.fulfill({
        status: 500,
        contentType: "application/json",
        body: '{"error":{"code":"INTERNAL_ERROR","message":"Erro interno. Tente novamente em instantes."}}',
      }),
    );
    await page.goto("/");
    await expect(alert(page)).toContainText("Erro interno");
  });

  test("banco indisponível (503) é tratado com mensagem clara no cadastro", async ({ page }) => {
    await page.goto("/users/new");
    await page.route("**/api/users", (route) =>
      route.fulfill({
        status: 503,
        contentType: "application/json",
        body: '{"error":{"code":"DATABASE_UNAVAILABLE","message":"O serviço está temporariamente indisponível. Tente novamente em instantes."}}',
      }),
    );

    await page.getByLabel("Nome").fill(ANA.name);
    await page.getByLabel("E-mail").fill(ANA.email);
    await page.getByRole("button", { name: "Cadastrar" }).click();

    await expect(alert(page)).toContainText("temporariamente indisponível");
    await expect(page.getByRole("button", { name: "Cadastrar" })).toBeEnabled();
  });

  test("resposta lenta mostra o carregamento e depois os dados", async ({ page }) => {
    await insertUsers([ANA]);
    await page.route("**/api/users", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 800));
      await route.continue();
    });
    await page.goto("/");

    await expect(page.getByText("Carregando usuários...")).toBeAttached();
    await expect(page.getByRole("row", { name: /Ana Souza/ })).toBeVisible();
  });

  test("a API devolve JSON de erro padronizado para rotas inválidas", async ({ request }) => {
    const missing = await request.get("/api/users/nao-existe");
    expect(missing.status()).toBe(404);
    expect((await missing.json()).error.code).toBe("USER_NOT_FOUND");

    const badBody = await request.post("/api/users", {
      data: "isso não é json",
      headers: { "Content-Type": "application/json" },
    });
    expect(badBody.status()).toBe(400);
  });

  test("página inexistente mostra a tela de 404 com caminho de volta", async ({ page }) => {
    await page.goto("/pagina-que-nao-existe");
    await expect(page.getByRole("heading", { name: "Página não encontrada" })).toBeVisible();
    await page.getByRole("link", { name: "Voltar para a lista" }).click();
    await expect(page).toHaveURL("/");
  });
});
