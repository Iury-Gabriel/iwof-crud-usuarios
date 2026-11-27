import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { ApiError } from "@/modules/users/ui/api/api-error";
import { usersApi } from "@/modules/users/ui/api/users-api";
import { UsersPage } from "@/modules/users/ui/components/UsersPage";
import { renderWithProviders } from "../../support/render";
import { sampleUsers } from "../../support/mocks";

vi.mock("next/link", async () => ({ default: (await import("../../support/mocks")).LinkMock }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() }, Toaster: () => null }));
vi.mock("@/modules/users/ui/api/users-api", () => ({
  usersApi: { list: vi.fn(), get: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn() },
}));

const [ana, bruno] = sampleUsers as [(typeof sampleUsers)[0], (typeof sampleUsers)[1]];

beforeEach(() => {
  vi.clearAllMocks();
});

describe("UsersPage: carregamento", () => {
  it("mostra o carregamento e depois a tabela", async () => {
    vi.mocked(usersApi.list).mockResolvedValue(sampleUsers);
    renderWithProviders(<UsersPage />);

    expect(screen.getByText("Carregando usuários...")).toBeInTheDocument();
    const table = await screen.findByRole("table", { name: "Lista de usuários cadastrados" });
    expect(within(table).getByText("Ana Souza")).toBeInTheDocument();
    expect(within(table).getByText("bruno@exemplo.com")).toBeInTheDocument();
  });

  it("mostra o total de pessoas cadastradas (singular e plural)", async () => {
    vi.mocked(usersApi.list).mockResolvedValue(sampleUsers);
    const { unmount } = renderWithProviders(<UsersPage />);
    expect(await screen.findByText("2 pessoas cadastradas")).toBeInTheDocument();
    unmount();

    vi.mocked(usersApi.list).mockResolvedValue([ana]);
    renderWithProviders(<UsersPage />);
    expect(await screen.findByText("1 pessoa cadastrada")).toBeInTheDocument();
  });

  it("mostra o estado vazio com chamada para cadastrar", async () => {
    vi.mocked(usersApi.list).mockResolvedValue([]);
    renderWithProviders(<UsersPage />);

    expect(await screen.findByText("Nenhum usuário cadastrado ainda")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Cadastrar o primeiro usuário" })).toHaveAttribute(
      "href",
      "/users/new",
    );
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
  });

  it("mostra o erro e deixa tentar de novo", async () => {
    vi.mocked(usersApi.list)
      .mockRejectedValueOnce(new ApiError("Não foi possível conectar ao servidor.", 0))
      .mockResolvedValueOnce(sampleUsers);
    renderWithProviders(<UsersPage />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível conectar ao servidor.");
    await userEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(await screen.findByText("Ana Souza")).toBeInTheDocument();
  });
});

describe("UsersPage: busca", () => {
  it("filtra ignorando acentos e maiúsculas, também pelo e-mail", async () => {
    vi.mocked(usersApi.list).mockResolvedValue([
      ...sampleUsers,
      { id: "3", name: "José Antônio", email: "jose@x.com" },
    ]);
    renderWithProviders(<UsersPage />);

    const search = await screen.findByRole("searchbox", { name: "Buscar por nome ou e-mail" });
    await userEvent.type(search, "JOSE");
    expect(screen.getByText("José Antônio")).toBeInTheDocument();
    expect(screen.queryByText("Ana Souza")).not.toBeInTheDocument();

    await userEvent.clear(search);
    await userEvent.type(search, "bruno@");
    expect(screen.getByText("Bruno Lima")).toBeInTheDocument();
    expect(screen.queryByText("Ana Souza")).not.toBeInTheDocument();
  });

  it("mostra 'sem resultados' e permite limpar a busca", async () => {
    vi.mocked(usersApi.list).mockResolvedValue(sampleUsers);
    renderWithProviders(<UsersPage />);

    await userEvent.type(await screen.findByRole("searchbox"), "zzz");
    expect(screen.getByText("Nenhum resultado")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Limpar busca" }));
    expect(screen.getByText("Ana Souza")).toBeInTheDocument();
  });
});

describe("UsersPage: ações", () => {
  it("tem links de edição e botões de remoção com o nome da pessoa", async () => {
    vi.mocked(usersApi.list).mockResolvedValue(sampleUsers);
    renderWithProviders(<UsersPage />);

    expect(await screen.findByRole("link", { name: "Editar Ana Souza" })).toHaveAttribute(
      "href",
      `/users/${ana.id}/edit`,
    );
    expect(screen.getByRole("button", { name: "Remover Bruno Lima" })).toBeInTheDocument();
  });

  it("só remove depois de confirmar: a pessoa some da lista na hora e o aviso aparece", async () => {
    // A segunda chamada é a busca feita depois da remoção, já sem a Ana.
    vi.mocked(usersApi.list).mockResolvedValueOnce(sampleUsers).mockResolvedValue([bruno]);
    vi.mocked(usersApi.remove).mockResolvedValue(undefined);
    renderWithProviders(<UsersPage />);

    await userEvent.click(await screen.findByRole("button", { name: "Remover Ana Souza" }));
    const dialog = screen.getByRole("alertdialog", { name: "Remover usuário?" });
    expect(usersApi.remove).not.toHaveBeenCalled();

    await userEvent.click(within(dialog).getByRole("button", { name: "Remover" }));

    await waitFor(() => expect(usersApi.remove).toHaveBeenCalledWith(ana.id));
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith("Usuário Ana Souza removido."));
    expect(screen.queryByText("ana@exemplo.com")).not.toBeInTheDocument();
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("cancela a remoção com Esc sem chamar a API", async () => {
    vi.mocked(usersApi.list).mockResolvedValue(sampleUsers);
    renderWithProviders(<UsersPage />);

    await userEvent.click(await screen.findByRole("button", { name: "Remover Ana Souza" }));
    await userEvent.keyboard("{Escape}");

    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(usersApi.remove).not.toHaveBeenCalled();
    expect(screen.getByText("Ana Souza")).toBeInTheDocument();
  });

  it("se a remoção falhar, a pessoa volta para a lista (rollback) e o erro é avisado", async () => {
    vi.mocked(usersApi.list).mockResolvedValue(sampleUsers);
    vi.mocked(usersApi.remove).mockRejectedValue(
      new ApiError("O servidor demorou demais para responder.", 0),
    );
    renderWithProviders(<UsersPage />);

    await userEvent.click(await screen.findByRole("button", { name: "Remover Bruno Lima" }));
    await userEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Remover" }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith("O servidor demorou demais para responder."),
    );
    expect(await screen.findByText("Bruno Lima")).toBeInTheDocument();
  });
});
