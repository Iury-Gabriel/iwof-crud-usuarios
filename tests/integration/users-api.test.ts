import { DELETE, GET as GET_ONE, PUT } from "@/app/api/users/[id]/route";
import { GET as GET_ALL, POST } from "@/app/api/users/route";
import { countUsers, insertUsers } from "../support/test-database";

const MISSING_ID = "00000000-0000-4000-8000-000000000000";

const body = (data: unknown, method = "POST") =>
  new Request("http://localhost/api/users", {
    method,
    headers: { "Content-Type": "application/json" },
    body: typeof data === "string" ? data : JSON.stringify(data),
  });

const withId = (id: string) => ({ params: Promise.resolve({ id }) });
const plain = (method = "GET") => new Request("http://localhost/api/users", { method });

async function createUser(name: string, email: string) {
  const response = await POST(body({ name, email }));
  return (await response.json()) as { id: string; name: string; email: string };
}

describe("GET /api/users", () => {
  it("devolve lista vazia com o banco vazio", async () => {
    const response = await GET_ALL();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([]);
  });

  it("lista os usuários do banco em ordem alfabética", async () => {
    await insertUsers([
      { name: "Zeca", email: "zeca@exemplo.com" },
      { name: "Ana", email: "ana@exemplo.com" },
    ]);
    const users = await (await GET_ALL()).json();
    expect(users.map((user: { name: string }) => user.name)).toEqual(["Ana", "Zeca"]);
  });
});

describe("POST /api/users", () => {
  it("cria o usuário no banco (201) com o header Location", async () => {
    const response = await POST(body({ name: "  Ana   Souza ", email: " ANA@Exemplo.com " }));

    expect(response.status).toBe(201);
    const user = await response.json();
    expect(user).toEqual({ id: expect.any(String), name: "Ana Souza", email: "ana@exemplo.com" });
    expect(response.headers.get("Location")).toBe(`/api/users/${user.id}`);
    expect(await countUsers()).toBe(1);
  });

  it("devolve 400 com o erro de cada campo e não grava nada", async () => {
    const response = await POST(body({ name: "A1", email: "ruim" }));

    expect(response.status).toBe(400);
    const { error } = await response.json();
    expect(error.code).toBe("VALIDATION_ERROR");
    expect(error.fieldErrors.name).toBeDefined();
    expect(error.fieldErrors.email).toContain("@");
    expect(await countUsers()).toBe(0);
  });

  it.each(["{nao-e-json", "", "null", "[]", "42"])("devolve 400 para o corpo %j", async (payload) => {
    const response = await POST(body(payload));
    expect(response.status).toBe(400);
    expect((await response.json()).error.code).toBe("INVALID_REQUEST_BODY");
  });

  it("devolve 400 (e não 500) quando os campos têm o tipo errado", async () => {
    const response = await POST(body({ name: 123, email: ["a@b.com"] }));
    expect(response.status).toBe(400);
  });

  it("devolve 409 para e-mail repetido, mesmo com maiúsculas diferentes", async () => {
    await createUser("Ana", "ana@exemplo.com");

    const response = await POST(body({ name: "Outra Ana", email: "ANA@exemplo.com" }));

    expect(response.status).toBe(409);
    expect((await response.json()).error.fieldErrors.email).toBeDefined();
    expect(await countUsers()).toBe(1);
  });

  it("duas requisições simultâneas com o mesmo e-mail: uma cria (201), a outra recebe 409", async () => {
    const responses = await Promise.all([
      POST(body({ name: "Ana Um", email: "corrida@exemplo.com" })),
      POST(body({ name: "Ana Dois", email: "corrida@exemplo.com" })),
    ]);

    expect(responses.map((response) => response.status).sort()).toEqual([201, 409]);
    expect(await countUsers()).toBe(1);
  });

  it("não deixa injeção de SQL passar: o texto malicioso é tratado como dado", async () => {
    const response = await POST(body({ name: "Robert'); DROP TABLE users;--", email: "bobby@exemplo.com" }));
    expect(response.status).toBe(400); // o nome tem símbolos inválidos
    expect(await countUsers()).toBe(0);

    await createUser("Ana", "ana@exemplo.com");
    const attack = await GET_ONE(plain(), withId("' OR '1'='1"));
    expect(attack.status).toBe(404);
    expect(await countUsers()).toBe(1);
  });
});

describe("GET /api/users/:id", () => {
  it("devolve o usuário", async () => {
    const created = await createUser("Ana", "ana@exemplo.com");
    const response = await GET_ONE(plain(), withId(created.id));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(created);
  });

  it.each([MISSING_ID, "id-invalido", "123"])("devolve 404 para o id %j", async (id) => {
    const response = await GET_ONE(plain(), withId(id));
    expect(response.status).toBe(404);
    expect((await response.json()).error.code).toBe("USER_NOT_FOUND");
  });
});

describe("PUT /api/users/:id", () => {
  it("edita e persiste", async () => {
    const created = await createUser("Ana", "ana@exemplo.com");

    const response = await PUT(
      body({ name: "Ana Paula", email: "ana.paula@exemplo.com" }, "PUT"),
      withId(created.id),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      id: created.id,
      name: "Ana Paula",
      email: "ana.paula@exemplo.com",
    });
    expect(await (await GET_ONE(plain(), withId(created.id))).json()).toMatchObject({ name: "Ana Paula" });
  });

  it("permite salvar mantendo o próprio e-mail", async () => {
    const created = await createUser("Ana", "ana@exemplo.com");
    const response = await PUT(
      body({ name: "Ana Maria", email: "ana@exemplo.com" }, "PUT"),
      withId(created.id),
    );
    expect(response.status).toBe(200);
  });

  it("devolve 409 ao usar o e-mail de outra pessoa", async () => {
    await createUser("Ana", "ana@exemplo.com");
    const bruno = await createUser("Bruno", "bruno@exemplo.com");

    const response = await PUT(body({ name: "Bruno", email: "ana@exemplo.com" }, "PUT"), withId(bruno.id));

    expect(response.status).toBe(409);
  });

  it("devolve 400 para dados inválidos e não altera o usuário", async () => {
    const created = await createUser("Ana", "ana@exemplo.com");

    const response = await PUT(body({ name: "", email: "x" }, "PUT"), withId(created.id));

    expect(response.status).toBe(400);
    expect(await (await GET_ONE(plain(), withId(created.id))).json()).toEqual(created);
  });

  it("devolve 404 para usuário inexistente", async () => {
    const response = await PUT(body({ name: "Ana", email: "ana@exemplo.com" }, "PUT"), withId(MISSING_ID));
    expect(response.status).toBe(404);
  });
});

describe("DELETE /api/users/:id", () => {
  it("remove (204) e o usuário some do banco", async () => {
    const created = await createUser("Ana", "ana@exemplo.com");

    const response = await DELETE(plain("DELETE"), withId(created.id));

    expect(response.status).toBe(204);
    expect(await countUsers()).toBe(0);
  });

  it("remover duas vezes: a segunda devolve 404", async () => {
    const created = await createUser("Ana", "ana@exemplo.com");
    await DELETE(plain("DELETE"), withId(created.id));

    const again = await DELETE(plain("DELETE"), withId(created.id));

    expect(again.status).toBe(404);
  });

  it.each([MISSING_ID, "id-invalido"])("devolve 404 para o id %j", async (id) => {
    expect((await DELETE(plain("DELETE"), withId(id))).status).toBe(404);
  });
});

describe("ciclo completo", () => {
  it("cadastra, lista, edita, remove e confere o estado final", async () => {
    const ana = await createUser("Ana Souza", "ana@exemplo.com");
    const bruno = await createUser("Bruno Lima", "bruno@exemplo.com");
    expect(await (await GET_ALL()).json()).toHaveLength(2);

    await PUT(body({ name: "Ana Paula Souza", email: "ana@exemplo.com" }, "PUT"), withId(ana.id));
    await DELETE(plain("DELETE"), withId(bruno.id));

    expect(await (await GET_ALL()).json()).toEqual([
      { id: ana.id, name: "Ana Paula Souza", email: "ana@exemplo.com" },
    ]);
  });
});
