import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { ApiError } from "@/modules/users/ui/api/api-error";
import { usersApi } from "@/modules/users/ui/api/users-api";
import { EditUserPage } from "@/modules/users/ui/components/EditUserPage";
import { NewUserPage } from "@/modules/users/ui/components/NewUserPage";
import { sampleUsers } from "../../support/mocks";
import { renderWithProviders } from "../../support/render";

const push = vi.fn();

vi.mock("next/navigation", () => ({ useRouter: () => ({ push, replace: vi.fn() }) }));
vi.mock("next/link", async () => ({ default: (await import("../../support/mocks")).LinkMock }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() }, Toaster: () => null }));
vi.mock("@/modules/users/ui/api/users-api", () => ({
  usersApi: { list: vi.fn(), get: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn() },
}));

const ana = sampleUsers[0]!;

beforeEach(() => vi.clearAllMocks());

describe("NewUserPage", () => {
  it("cadastra, avisa o sucesso e volta para a lista", async () => {
    vi.mocked(usersApi.create).mockResolvedValue({
      id: "x",
      name: "Maria Silva",
      email: "maria@exemplo.com",
    });
    renderWithProviders(<NewUserPage />);

    await userEvent.type(screen.getByLabelText("Nome"), "Maria Silva");
    await userEvent.type(screen.getByLabelText("E-mail"), "maria@exemplo.com");
    await userEvent.click(screen.getByRole("button", { name: "Cadastrar" }));

    expect(usersApi.create).toHaveBeenCalledWith({ name: "Maria Silva", email: "maria@exemplo.com" });
    await waitFor(() => expect(push).toHaveBeenCalledWith("/"));
    expect(toast.success).toHaveBeenCalledWith("Usuário cadastrado com sucesso.");
  });

  it("não navega nem avisa sucesso se o cadastro falhar", async () => {
    vi.mocked(usersApi.create).mockRejectedValue(new ApiError("Erro de servidor.", 500));
    renderWithProviders(<NewUserPage />);

    await userEvent.type(screen.getByLabelText("Nome"), "Maria Silva");
    await userEvent.type(screen.getByLabelText("E-mail"), "maria@exemplo.com");
    await userEvent.click(screen.getByRole("button", { name: "Cadastrar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Erro de servidor.");
    expect(push).not.toHaveBeenCalled();
    expect(toast.success).not.toHaveBeenCalled();
  });
});

describe("EditUserPage", () => {
  it("mostra o carregamento e depois o formulário preenchido", async () => {
    vi.mocked(usersApi.get).mockResolvedValue(ana);
    renderWithProviders(<EditUserPage id={ana.id} />);

    expect(screen.getByText("Carregando usuário...")).toBeInTheDocument();
    expect(await screen.findByLabelText("Nome")).toHaveValue("Ana Souza");
    expect(screen.getByLabelText("E-mail")).toHaveValue("ana@exemplo.com");
  });

  it("salva as alterações, avisa o sucesso e volta para a lista", async () => {
    vi.mocked(usersApi.get).mockResolvedValue(ana);
    vi.mocked(usersApi.update).mockResolvedValue({ ...ana, name: "Ana Paula" });
    renderWithProviders(<EditUserPage id={ana.id} />);

    const name = await screen.findByLabelText("Nome");
    await userEvent.clear(name);
    await userEvent.type(name, "Ana Paula");
    await userEvent.click(screen.getByRole("button", { name: "Salvar alterações" }));

    expect(usersApi.update).toHaveBeenCalledWith(ana.id, { name: "Ana Paula", email: "ana@exemplo.com" });
    await waitFor(() => expect(push).toHaveBeenCalledWith("/"));
    expect(toast.success).toHaveBeenCalledWith("Usuário atualizado com sucesso.");
  });

  it("explica quando o usuário não existe mais", async () => {
    vi.mocked(usersApi.get).mockRejectedValue(new ApiError("Usuário não encontrado.", 404, "USER_NOT_FOUND"));
    renderWithProviders(<EditUserPage id="nao-existe" />);

    expect(await screen.findByText("Usuário não encontrado")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voltar para a lista" })).toHaveAttribute("href", "/");
  });

  it("mostra erro de carregamento e permite tentar de novo", async () => {
    vi.mocked(usersApi.get)
      .mockRejectedValueOnce(new ApiError("O servidor encontrou um problema.", 500))
      .mockResolvedValueOnce(ana);
    renderWithProviders(<EditUserPage id={ana.id} />);

    expect(await screen.findByRole("alert")).toHaveTextContent("O servidor encontrou um problema.");
    await userEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(await screen.findByLabelText("Nome")).toHaveValue("Ana Souza");
  });
});
