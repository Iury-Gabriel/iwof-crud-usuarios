import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ApiError } from "@/modules/users/ui/api/api-error";
import { usersApi } from "@/modules/users/ui/api/users-api";
import { UsersPage } from "@/modules/users/ui/components/UsersPage";
import { sampleUsers } from "../../support/mocks";

const replace = vi.fn();
let feedback: string | null = null;

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace, push: vi.fn() }),
  useSearchParams: () => ({ get: (key: string) => (key === "feedback" ? feedback : null) }),
}));
vi.mock("next/link", async () => ({ default: (await import("../../support/mocks")).LinkMock }));
vi.mock("@/modules/users/ui/api/users-api", () => ({
  usersApi: { list: vi.fn(), get: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn() },
}));

const [ana, bruno] = sampleUsers as [(typeof sampleUsers)[0], (typeof sampleUsers)[1]];

beforeEach(() => {
  vi.clearAllMocks();
  feedback = null;
});

describe("UsersPage: carregamento", () => {
  it("mostra o carregamento e depois a tabela", async () => {
    vi.mocked(usersApi.list).mockResolvedValue(sampleUsers);
    render(<UsersPage />);

    expect(screen.getByText("Carregando usuários...")).toBeInTheDocument();
    const table = await screen.findByRole("table", { name: "Lista de usuários cadastrados" });
    expect(within(table).getByText("Ana Souza")).toBeInTheDocument();
    expect(within(table).getByText("bruno@exemplo.com")).toBeInTheDocument();
  });

  it("mostra o total de pessoas cadastradas (singular e plural)", async () => {
    vi.mocked(usersApi.list).mockResolvedValue(sampleUsers);
    const { unmount } = render(<UsersPage />);
    expect(await screen.findByText("2 pessoas cadastradas")).toBeInTheDocument();
    unmount();

    vi.mocked(usersApi.list).mockResolvedValue([ana]);
    render(<UsersPage />);
    expect(await screen.findByText("1 pessoa cadastrada")).toBeInTheDocument();
  });

  it("mostra o estado vazio com chamada para cadastrar", async () => {
    vi.mocked(usersApi.list).mockResolvedValue([]);
    render(<UsersPage />);

    expect(await screen.findByText("Nenhum usuário cadastrado ainda")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Cadastrar o primeiro usuário" })).toHaveAttribute("href", "/users/new");
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
  });

  it("mostra o erro e deixa tentar de novo", async () => {
    vi.mocked(usersApi.list)
      .mockRejectedValueOnce(new ApiError("Não foi possível conectar ao servidor.", 0))
      .mockResolvedValueOnce(sampleUsers);
    render(<UsersPage />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível conectar ao servidor.");
    await userEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(await screen.findByText("Ana Souza")).toBeInTheDocument();
  });
});

describe("UsersPage: busca", () => {
  it("filtra ignorando acentos e maiúsculas, também pelo e-mail", async () => {
    vi.mocked(usersApi.list).mockResolvedValue([...sampleUsers, { id: "3", name: "José Antônio", email: "jose@x.com" }]);
    render(<UsersPage />);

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
    render(<UsersPage />);

    await userEvent.type(await screen.findByRole("searchbox"), "zzz");
    expect(screen.getByText("Nenhum resultado")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Limpar busca" }));
    expect(screen.getByText("Ana Souza")).toBeInTheDocument();
  });
});

describe("UsersPage: ações", () => {
  it("tem links de edição e botões de remoção com o nome da pessoa", async () => {
    vi.mocked(usersApi.list).mockResolvedValue(sampleUsers);
    render(<UsersPage />);

    expect(await screen.findByRole("link", { name: "Editar Ana Souza" })).toHaveAttribute("href", `/users/${ana.id}/edit`);
    expect(screen.getByRole("button", { name: "Remover Bruno Lima" })).toBeInTheDocument();
  });

  it("só remove depois de confirmar, e avisa o resultado", async () => {
    vi.mocked(usersApi.list).mockResolvedValue(sampleUsers);
    vi.mocked(usersApi.remove).mockResolvedValue(undefined);
    render(<UsersPage />);

    await userEvent.click(await screen.findByRole("button", { name: "Remover Ana Souza" }));
    const dialog = screen.getByRole("alertdialog", { name: "Remover usuário?" });
    expect(usersApi.remove).not.toHaveBeenCalled();

    await userEvent.click(within(dialog).getByRole("button", { name: "Remover" }));

    expect(usersApi.remove).toHaveBeenCalledWith(ana.id);
    expect(await screen.findByRole("status")).toHaveTextContent("Usuário Ana Souza removido.");
    expect(screen.queryByText("ana@exemplo.com")).not.toBeInTheDocument();
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("cancela a remoção com Esc sem chamar a API", async () => {
    vi.mocked(usersApi.list).mockResolvedValue(sampleUsers);
    render(<UsersPage />);

    await userEvent.click(await screen.findByRole("button", { name: "Remover Ana Souza" }));
    await userEvent.keyboard("{Escape}");

    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(usersApi.remove).not.toHaveBeenCalled();
    expect(screen.getByText("Ana Souza")).toBeInTheDocument();
  });

  it("se a remoção falhar, mostra o erro e mantém a pessoa na lista", async () => {
    vi.mocked(usersApi.list).mockResolvedValue(sampleUsers);
    vi.mocked(usersApi.remove).mockRejectedValue(new ApiError("O servidor demorou demais para responder.", 0));
    render(<UsersPage />);

    await userEvent.click(await screen.findByRole("button", { name: "Remover Bruno Lima" }));
    await userEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Remover" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("demorou demais");
    expect(screen.getByText("Bruno Lima")).toBeInTheDocument();
    expect(bruno).toBeDefined();
  });
});

describe("UsersPage: mensagem vinda do cadastro", () => {
  it.each([
    ["created", "Usuário cadastrado com sucesso."],
    ["updated", "Usuário atualizado com sucesso."],
  ])("mostra a mensagem de %s e limpa o parâmetro da URL", async (key, text) => {
    feedback = key;
    vi.mocked(usersApi.list).mockResolvedValue(sampleUsers);
    render(<UsersPage />);

    expect(await screen.findByRole("status")).toHaveTextContent(text);
    expect(replace).toHaveBeenCalledWith("/", { scroll: false });
  });

  it("ignora um parâmetro desconhecido", async () => {
    feedback = "qualquer-coisa";
    vi.mocked(usersApi.list).mockResolvedValue(sampleUsers);
    render(<UsersPage />);

    await screen.findByRole("table");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });
});
