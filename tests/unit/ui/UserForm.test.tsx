import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ApiError } from "@/modules/users/ui/api/api-error";
import { UserForm } from "@/modules/users/ui/components/UserForm";

vi.mock("next/link", async () => ({ default: (await import("../../support/mocks")).LinkMock }));

const nameField = () => screen.getByLabelText("Nome");
const emailField = () => screen.getByLabelText("E-mail");
const submit = () => screen.getByRole("button", { name: "Cadastrar" });

function setup(onSubmit = vi.fn().mockResolvedValue(undefined)) {
  const view = render(<UserForm submitLabel="Cadastrar" onSubmit={onSubmit} />);
  return { onSubmit, ...view };
}

describe("UserForm: máscaras", () => {
  it("limpa números e símbolos do nome enquanto a pessoa digita", async () => {
    setup();
    await userEvent.type(nameField(), "An4a S0uza!");
    expect(nameField()).toHaveValue("Ana Suza");
  });

  it("limpa a colagem de um nome sujo", async () => {
    setup();
    await userEvent.click(nameField());
    await userEvent.paste("  123 Maria   Silva @@");
    expect(nameField()).toHaveValue("Maria Silva ");
  });

  it("deixa o e-mail em minúsculas e sem espaços", async () => {
    setup();
    await userEvent.type(emailField(), "Maria @Exemplo.COM");
    expect(emailField()).toHaveValue("maria@exemplo.com");
  });

  it("mostra o contador de caracteres do nome e impede passar do limite", async () => {
    setup();
    await userEvent.type(nameField(), "Maria");
    expect(screen.getByText("5/100")).toBeInTheDocument();
    expect(nameField()).toHaveAttribute("maxlength", "100");
  });
});

describe("UserForm: validação", () => {
  it("não mostra erro antes da pessoa sair do campo", async () => {
    setup();
    await userEvent.type(emailField(), "maria");
    expect(screen.queryByText(/Falta o @/)).not.toBeInTheDocument();
  });

  it("mostra o erro certo do e-mail ao sair do campo e some quando corrige", async () => {
    setup();
    await userEvent.type(emailField(), "maria");
    await userEvent.tab();
    expect(await screen.findByText(/Falta o @/)).toBeInTheDocument();
    expect(emailField()).toHaveAttribute("aria-invalid", "true");

    await userEvent.type(emailField(), "@exemplo");
    expect(screen.getByText(/precisa de um ponto/)).toBeInTheDocument();

    await userEvent.type(emailField(), ".com");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(emailField()).not.toHaveAttribute("aria-invalid");
  });

  it("mostra erros de todos os campos ao tentar enviar vazio e foca o primeiro", async () => {
    const { onSubmit } = setup();
    await userEvent.click(submit());

    expect(screen.getByText("Informe o nome.")).toBeInTheDocument();
    expect(screen.getByText("Informe o e-mail.")).toBeInTheDocument();
    expect(nameField()).toHaveFocus();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("foca o e-mail quando só ele está inválido", async () => {
    setup();
    await userEvent.type(nameField(), "Maria");
    await userEvent.click(submit());
    expect(emailField()).toHaveFocus();
  });
});

describe("UserForm: envio", () => {
  const fillValid = async () => {
    await userEvent.type(nameField(), "Maria Silva");
    await userEvent.type(emailField(), "maria@exemplo.com");
  };

  it("envia os dados limpos", async () => {
    const { onSubmit } = setup();
    await fillValid();
    await userEvent.click(submit());
    expect(onSubmit).toHaveBeenCalledWith({ name: "Maria Silva", email: "maria@exemplo.com" });
  });

  it("evita envio duplo: desabilita o botão e mostra o estado de carregamento", async () => {
    let finish: () => void = () => {};
    const onSubmit = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    setup(onSubmit);
    await fillValid();

    await userEvent.click(submit());
    const busyButton = await screen.findByRole("button", { name: "Salvando..." });
    expect(busyButton).toBeDisabled();
    await userEvent.click(busyButton);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    finish();
  });

  it("mostra o erro do servidor no campo, no alerta e devolve o foco ao campo", async () => {
    const onSubmit = vi
      .fn()
      .mockRejectedValue(
        new ApiError("Já existe um usuário com este e-mail.", 409, "EMAIL_ALREADY_IN_USE", {
          email: "Já existe um usuário com este e-mail.",
        }),
      );
    setup(onSubmit);
    await fillValid();
    await userEvent.click(submit());

    expect(await screen.findByRole("alert")).toHaveTextContent("Já existe um usuário com este e-mail.");
    await waitFor(() => expect(emailField()).toHaveFocus());
    expect(emailField()).toHaveAttribute("aria-invalid", "true");
    expect(submit()).toBeEnabled();
  });

  it("o erro do servidor some do campo quando a pessoa volta a digitar", async () => {
    const onSubmit = vi.fn().mockRejectedValue(new ApiError("Já existe.", 409, "X", { email: "Já existe." }));
    setup(onSubmit);
    await fillValid();
    await userEvent.click(submit());
    await screen.findByRole("alert");

    await userEvent.type(emailField(), "x");
    expect(emailField()).not.toHaveAttribute("aria-invalid");
  });

  it("mostra erro de rede sem marcar nenhum campo", async () => {
    setup(vi.fn().mockRejectedValue(new ApiError("Não foi possível conectar ao servidor.", 0, "NETWORK_ERROR")));
    await fillValid();
    await userEvent.click(submit());

    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível conectar ao servidor.");
    expect(nameField()).not.toHaveAttribute("aria-invalid");
  });

  it("mostra mensagem padrão para erro que não é ApiError", async () => {
    setup(vi.fn().mockRejectedValue("falhou"));
    await fillValid();
    await userEvent.click(submit());
    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível salvar");
  });
});

describe("UserForm: edição e prévia", () => {
  it("começa preenchido com os valores iniciais", () => {
    render(
      <UserForm
        initialValues={{ name: "Ana Souza", email: "ana@exemplo.com" }}
        submitLabel="Salvar alterações"
        onSubmit={vi.fn()}
      />,
    );
    expect(nameField()).toHaveValue("Ana Souza");
    expect(emailField()).toHaveValue("ana@exemplo.com");
  });

  it("atualiza a prévia ao vivo, e ela é decorativa (aria-hidden)", async () => {
    const { container } = setup();
    const preview = container.querySelector(".preview");
    expect(preview).toHaveAttribute("aria-hidden", "true");
    expect(preview).toHaveTextContent("Nome do usuário");

    await userEvent.type(nameField(), "Maria Silva");
    await userEvent.type(emailField(), "maria@exemplo.com");

    expect(preview).toHaveTextContent("Maria Silva");
    expect(preview).toHaveTextContent("maria@exemplo.com");
    expect(preview).toHaveTextContent("MS");
  });

  it("tem o link para cancelar", () => {
    setup();
    expect(screen.getByRole("link", { name: "Cancelar" })).toHaveAttribute("href", "/");
  });
});
