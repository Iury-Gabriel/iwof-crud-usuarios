// @vitest-environment node
import { http, HttpResponse, delay } from "msw";
import { ApiError } from "@/modules/users/ui/api/api-error";
import { usersApi } from "@/modules/users/ui/api/users-api";
import { API_ORIGIN, server } from "../../support/msw-server";

const user = { id: "2f6f0d0e-6d41-4c0a-9d0a-5c7c3d1c0001", name: "Ana", email: "ana@exemplo.com" };
const api = (path: string) => `${API_ORIGIN}${path}`;

beforeAll(() => server.listen());
afterAll(() => server.close());

beforeEach(() => {
  // O cliente chama caminhos relativos (/api/users); aqui eles passam a apontar para a origem do MSW.
  // O fetch é lido depois do `server.listen()`, para pegar a versão interceptada pelo MSW.
  const interceptedFetch = globalThis.fetch;
  vi.stubGlobal("fetch", (input: RequestInfo | URL, init?: RequestInit) =>
    interceptedFetch(
      typeof input === "string" && input.startsWith("/") ? `${API_ORIGIN}${input}` : input,
      init,
    ),
  );
});

afterEach(() => {
  server.resetHandlers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("usersApi", () => {
  it("list busca /api/users e devolve a lista", async () => {
    server.use(http.get(api("/api/users"), () => HttpResponse.json([user])));
    expect(await usersApi.list()).toEqual([user]);
  });

  it("get busca um usuário pelo id", async () => {
    server.use(http.get(api(`/api/users/${user.id}`), () => HttpResponse.json(user)));
    expect(await usersApi.get(user.id)).toEqual(user);
  });

  it("create envia POST com o corpo em JSON", async () => {
    let received: unknown;
    server.use(
      http.post(api("/api/users"), async ({ request }) => {
        received = await request.json();
        return HttpResponse.json(user, { status: 201 });
      }),
    );

    await usersApi.create({ name: "Ana", email: "ana@exemplo.com" });

    expect(received).toEqual({ name: "Ana", email: "ana@exemplo.com" });
  });

  it("update usa PUT e o id (escapado) na URL", async () => {
    let method = "";
    server.use(
      http.put(api("/api/users/a%2Fb"), ({ request }) => {
        method = request.method;
        return HttpResponse.json(user);
      }),
    );
    await usersApi.update("a/b", { name: "Ana", email: "ana@exemplo.com" });
    expect(method).toBe("PUT");
  });

  it("remove usa DELETE e aceita resposta 204 sem corpo", async () => {
    server.use(http.delete(api(`/api/users/${user.id}`), () => new HttpResponse(null, { status: 204 })));
    await expect(usersApi.remove(user.id)).resolves.toBeUndefined();
  });

  it("converte o erro da API em ApiError com mensagem, código e erros por campo", async () => {
    server.use(
      http.post(api("/api/users"), () =>
        HttpResponse.json(
          {
            error: {
              code: "EMAIL_ALREADY_IN_USE",
              message: "Já existe.",
              fieldErrors: { email: "Já existe." },
            },
          },
          { status: 409 },
        ),
      ),
    );

    const error = await usersApi.create(user).catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 409, code: "EMAIL_ALREADY_IN_USE", message: "Já existe." });
    expect(error.fieldErrors).toEqual({ email: "Já existe." });
  });

  it("marca 404 como não encontrado", async () => {
    server.use(
      http.get(api(`/api/users/${user.id}`), () =>
        HttpResponse.json({ error: { code: "USER_NOT_FOUND", message: "Sumiu." } }, { status: 404 }),
      ),
    );
    const error = await usersApi.get(user.id).catch((e) => e);
    expect(error.isNotFound).toBe(true);
  });

  it("usa mensagem amigável quando o erro 5xx não traz JSON (ex.: página do proxy)", async () => {
    server.use(
      http.get(api("/api/users"), () => new HttpResponse("<html>Bad Gateway</html>", { status: 502 })),
    );
    const error = await usersApi.list().catch((e) => e);
    expect(error.status).toBe(502);
    expect(error.message).toContain("servidor encontrou um problema");
  });

  it("usa mensagem genérica quando um erro 4xx não traz JSON", async () => {
    server.use(http.get(api("/api/users"), () => new HttpResponse("", { status: 400 })));
    const error = await usersApi.list().catch((e) => e);
    expect(error.message).toContain("Algo deu errado");
  });

  it("avisa quando a resposta de sucesso não é JSON válido", async () => {
    server.use(http.get(api("/api/users"), () => new HttpResponse("não é json", { status: 200 })));
    const error = await usersApi.list().catch((e) => e);
    expect(error).toMatchObject({ code: "INVALID_RESPONSE" });
  });

  it("explica falha de rede", async () => {
    server.use(http.get(api("/api/users"), () => HttpResponse.error()));
    const error = await usersApi.list().catch((e) => e);
    expect(error).toMatchObject({ status: 0, code: "NETWORK_ERROR" });
    expect(error.message).toContain("conectar ao servidor");
  });

  it("explica quando o aparelho está sem internet", async () => {
    Object.defineProperty(globalThis.navigator, "onLine", { configurable: true, get: () => false });
    server.use(http.get(api("/api/users"), () => HttpResponse.error()));

    const error = await usersApi.list().catch((e) => e);

    expect(error.message).toContain("sem conexão com a internet");
    Reflect.deleteProperty(globalThis.navigator, "onLine");
  });

  it("explica quando o servidor demora demais (timeout)", async () => {
    // Em vez de esperar 10 s de verdade, o tempo limite já nasce estourado.
    vi.spyOn(AbortSignal, "timeout").mockReturnValue(
      AbortSignal.abort(new DOMException("timeout", "TimeoutError")),
    );
    server.use(
      http.get(api("/api/users"), async () => {
        await delay("infinite");
        return HttpResponse.json([]);
      }),
    );

    const error = await usersApi.list().catch((e) => e);

    expect(error).toMatchObject({ status: 0, code: "TIMEOUT" });
  });

  it("deixa passar o cancelamento feito pela própria tela", async () => {
    const controller = new AbortController();
    controller.abort();
    server.use(http.get(api("/api/users"), () => HttpResponse.json([])));

    const error = await usersApi.list({ signal: controller.signal }).catch((e) => e);

    expect(error).not.toBeInstanceOf(ApiError);
    expect(error.name).toBe("AbortError");
  });
});
