import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Avatar, getInitials, toneFromName } from "@/shared/ui/Avatar";
import { ConfirmDialog } from "@/shared/ui/ConfirmDialog";
import { TextField } from "@/shared/ui/TextField";

describe("getInitials", () => {
  it("usa a primeira letra do primeiro e do último nome", () => {
    expect(getInitials("Ana Paula Souza")).toBe("AS");
  });

  it("funciona com um nome só, com espaços sobrando e vazio", () => {
    expect(getInitials("  bruno ")).toBe("B");
    expect(getInitials("   ")).toBe("?");
  });
});

describe("Avatar", () => {
  it("é decorativo: fica oculto para leitores de tela e mostra as iniciais", () => {
    render(<Avatar name="Ana Souza" />);
    const avatar = screen.getByTestId("avatar");
    expect(avatar).toHaveAttribute("aria-hidden", "true");
    expect(avatar).toHaveTextContent("AS");
  });

  it("usa sempre o mesmo tom para o mesmo nome, dentro da paleta", () => {
    expect(toneFromName("Ana Souza")).toBe(toneFromName("Ana Souza"));
    for (const name of ["Ana", "Bruno", "Carla", "Daniel", "Elisa"]) {
      expect(toneFromName(name)).toBeGreaterThanOrEqual(0);
      expect(toneFromName(name)).toBeLessThan(4);
    }
  });
});

describe("TextField", () => {
  it("liga o label ao campo", () => {
    render(<TextField label="Nome" />);
    expect(screen.getByLabelText("Nome")).toBeInTheDocument();
  });

  it("sem erro, o campo não é marcado como inválido", () => {
    render(<TextField label="Nome" />);
    expect(screen.getByLabelText("Nome")).not.toHaveAttribute("aria-invalid");
  });

  it("com erro, marca como inválido e liga a mensagem ao campo", () => {
    render(<TextField label="Nome" error="Informe o nome." />);
    const input = screen.getByLabelText("Nome");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Informe o nome.");
  });

  it("liga dica e erro ao mesmo campo", () => {
    render(<TextField label="Nome" hint="Só letras." error="Informe o nome." />);
    expect(screen.getByLabelText("Nome")).toHaveAccessibleDescription("Só letras. Informe o nome.");
  });

  it("mostra o contador sem poluir a leitura (aria-hidden)", () => {
    render(<TextField label="Nome" counter="3/100" />);
    expect(screen.getByText("3/100")).toHaveAttribute("aria-hidden", "true");
  });
});

describe("ConfirmDialog", () => {
  const setup = (props: Partial<React.ComponentProps<typeof ConfirmDialog>> = {}) => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <>
        <button>Abrir</button>
        <ConfirmDialog
          title="Remover?"
          description="Não pode ser desfeito."
          confirmLabel="Remover"
          onConfirm={onConfirm}
          onCancel={onCancel}
          {...props}
        />
      </>,
    );
    return { onConfirm, onCancel };
  };

  it("expõe título e descrição como um alertdialog, e esconde o resto da página dos leitores de tela", () => {
    setup();
    const dialog = screen.getByRole("alertdialog", { name: "Remover?" });
    expect(dialog).toHaveAccessibleDescription("Não pode ser desfeito.");
    // Enquanto o diálogo está aberto, o botão "Abrir" da página fica inacessível (modal de verdade).
    expect(screen.queryByRole("button", { name: "Abrir" })).not.toBeInTheDocument();
  });

  it("começa com o foco no botão seguro (Cancelar)", () => {
    setup();
    expect(screen.getByRole("button", { name: "Cancelar" })).toHaveFocus();
  });

  it("cancela pelo botão Cancelar", async () => {
    const { onConfirm, onCancel } = setup();
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("cancela com Esc", async () => {
    const { onCancel } = setup();
    await userEvent.keyboard("{Escape}");
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("prende o foco: Tab no último botão volta ao primeiro, e Shift+Tab no primeiro vai ao último", async () => {
    setup();
    const cancel = screen.getByRole("button", { name: "Cancelar" });
    const confirm = screen.getByRole("button", { name: "Remover" });

    await userEvent.tab();
    expect(confirm).toHaveFocus();
    await userEvent.tab();
    expect(cancel).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(confirm).toHaveFocus();
  });

  it("confirmar não conta como cancelamento", async () => {
    const { onConfirm, onCancel } = setup();
    await userEvent.click(screen.getByRole("button", { name: "Remover" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
  });

  it("devolve o foco a quem abriu o diálogo ao fechar", async () => {
    const opener = document.createElement("button");
    document.body.append(opener);
    opener.focus();

    const { unmount } = render(
      <ConfirmDialog title="T" description="D" confirmLabel="OK" onConfirm={() => {}} onCancel={() => {}} />,
    );
    expect(opener).not.toHaveFocus();
    unmount();
    await waitFor(() => expect(opener).toHaveFocus());
    opener.remove();
  });
});
