import { ApiError } from "@/modules/users/ui/api/api-error";
import { usersApi } from "@/modules/users/ui/api/users-api";

const user = { id: "2f6f0d0e-6d41-4c0a-9d0a-5c7c3d1c0001", name: "Ana", email: "ana@exemplo.com" };

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("usersApi", () => {
  it("list busca /api/users e devolve a lista", async () => {
    fetchMock.mockResolvedValue(jsonResponse([user]));
    expect(await usersApi.list()).toEqual([user]);
    expect(fetchMock).toHaveBeenCalledWith("/api/users", expect.objectContaining({ cache: "no-store" }));
  });

  it("create envia POST com o corpo em JSON", async () => {
    fetchMock.mockResolvedValue(jsonResponse(user, 201));
    await usersApi.create({ name: "Ana", email: "ana@exemplo.com" });

    const [, init] = fetchMock.mock.calls[0]!;
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({ name: "Ana", email: "ana@exemplo.com" });
  });

  it("update e remove usam o id (escapado) na URL", async () => {
    fetchMock.mockResolvedValue(jsonResponse(user));
    await usersApi.update("a/b", { name: "Ana", email: "ana@exemplo.com" });
    expect(fetchMock.mock.calls[0]![0]).toBe("/api/users/a%2Fb");

    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));
    await expect(usersApi.remove(user.id)).resolves.toBeUndefined();
  });

  it("converte o erro da API em ApiError com mensagem, código e erros por campo", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        { error: { code: "EMAIL_ALREADY_IN_USE", message: "Já existe.", fieldErrors: { email: "Já existe." } } },
        409,
      ),
    );

    const error = await usersApi.create(user).catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 409, code: "EMAIL_ALREADY_IN_USE", message: "Já existe." });
    expect(error.fieldErrors).toEqual({ email: "Já existe." });
  });

  it("marca 404 como não encontrado", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ error: { code: "USER_NOT_FOUND", message: "Sumiu." } }, 404));
    const error = await usersApi.get(user.id).catch((e) => e);
    expect(error.isNotFound).toBe(true);
  });

  it("usa mensagem amigável quando o erro 5xx não traz JSON (ex.: página do proxy)", async () => {
    fetchMock.mockResolvedValue(new Response("<html>Bad Gateway</html>", { status: 502 }));
    const error = await usersApi.list().catch((e) => e);
    expect(error.status).toBe(502);
    expect(error.message).toContain("servidor encontrou um problema");
  });

  it("usa mensagem genérica quando um erro 4xx não traz JSON", async () => {
    fetchMock.mockResolvedValue(new Response("", { status: 400 }));
    const error = await usersApi.list().catch((e) => e);
    expect(error.message).toContain("Algo deu errado");
  });

  it("avisa quando a resposta de sucesso não é JSON válido", async () => {
    fetchMock.mockResolvedValue(new Response("não é json", { status: 200 }));
    const error = await usersApi.list().catch((e) => e);
    expect(error).toMatchObject({ code: "INVALID_RESPONSE" });
  });

  it("explica falha de rede", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    const error = await usersApi.list().catch((e) => e);
    expect(error).toMatchObject({ status: 0, code: "NETWORK_ERROR" });
    expect(error.message).toContain("conectar ao servidor");
  });

  it("explica quando o aparelho está sem internet", async () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    const error = await usersApi.list().catch((e) => e);
    expect(error.message).toContain("sem conexão com a internet");
  });

  it("explica quando o servidor demora demais (timeout)", async () => {
    fetchMock.mockRejectedValue(new DOMException("timeout", "TimeoutError"));
    const error = await usersApi.list().catch((e) => e);
    expect(error).toMatchObject({ status: 0, code: "TIMEOUT" });
  });

  it("deixa passar o cancelamento feito pela própria tela", async () => {
    const controller = new AbortController();
    controller.abort();
    fetchMock.mockRejectedValue(new DOMException("abort", "AbortError"));

    const error = await usersApi.list({ signal: controller.signal }).catch((e) => e);

    expect(error).not.toBeInstanceOf(ApiError);
    expect(error.name).toBe("AbortError");
  });
});
