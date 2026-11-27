import { createUserUseCases } from "@/modules/users/infrastructure/container";
import { EmailAlreadyInUseError, UserNotFoundError, ValidationError } from "@/modules/users/domain/errors";
import { InMemoryUserRepository } from "../../support/in-memory-user-repository";

function setup() {
  return createUserUseCases(new InMemoryUserRepository());
}

const MISSING_ID = "00000000-0000-4000-8000-000000000000";

describe("CreateUser", () => {
  it("cria o usuário e devolve o DTO", async () => {
    const { createUser } = setup();
    const user = await createUser.execute({ name: "Ana Souza", email: "ANA@exemplo.com" });
    expect(user).toEqual({ id: expect.any(String), name: "Ana Souza", email: "ana@exemplo.com" });
  });

  it("recusa dados inválidos com ValidationError", async () => {
    await expect(setup().createUser.execute({ name: "", email: "x" })).rejects.toBeInstanceOf(
      ValidationError,
    );
  });

  it("recusa e-mail repetido, ignorando maiúsculas", async () => {
    const { createUser } = setup();
    await createUser.execute({ name: "Ana", email: "ana@exemplo.com" });
    await expect(createUser.execute({ name: "Outra Ana", email: "ANA@exemplo.com" })).rejects.toBeInstanceOf(
      EmailAlreadyInUseError,
    );
  });
});

describe("ListUsers", () => {
  it("ordena por nome ignorando acentos e maiúsculas", async () => {
    const { createUser, listUsers } = setup();
    await createUser.execute({ name: "Zeca", email: "zeca@exemplo.com" });
    await createUser.execute({ name: "Álvaro", email: "alvaro@exemplo.com" });
    await createUser.execute({ name: "bruno", email: "bruno@exemplo.com" });

    expect((await listUsers.execute()).map((user) => user.name)).toEqual(["Álvaro", "bruno", "Zeca"]);
  });

  it("devolve lista vazia quando não há usuários", async () => {
    expect(await setup().listUsers.execute()).toEqual([]);
  });
});

describe("GetUser", () => {
  it("busca pelo id", async () => {
    const { createUser, getUser } = setup();
    const created = await createUser.execute({ name: "Ana", email: "ana@exemplo.com" });
    expect(await getUser.execute(created.id)).toEqual(created);
  });

  it.each([MISSING_ID, "id-invalido", ""])("lança UserNotFoundError para %j", async (id) => {
    await expect(setup().getUser.execute(id)).rejects.toBeInstanceOf(UserNotFoundError);
  });
});

describe("UpdateUser", () => {
  it("atualiza nome e e-mail mantendo o id", async () => {
    const { createUser, updateUser } = setup();
    const created = await createUser.execute({ name: "Ana", email: "ana@exemplo.com" });

    const updated = await updateUser.execute(created.id, {
      name: "Ana Paula",
      email: "ana.paula@exemplo.com",
    });

    expect(updated).toEqual({ id: created.id, name: "Ana Paula", email: "ana.paula@exemplo.com" });
  });

  it("permite manter o próprio e-mail", async () => {
    const { createUser, updateUser } = setup();
    const created = await createUser.execute({ name: "Ana", email: "ana@exemplo.com" });
    await expect(
      updateUser.execute(created.id, { name: "Ana Maria", email: "ana@exemplo.com" }),
    ).resolves.toBeDefined();
  });

  it("recusa o e-mail de outra pessoa", async () => {
    const { createUser, updateUser } = setup();
    await createUser.execute({ name: "Ana", email: "ana@exemplo.com" });
    const bruno = await createUser.execute({ name: "Bruno", email: "bruno@exemplo.com" });

    await expect(
      updateUser.execute(bruno.id, { name: "Bruno", email: "ana@exemplo.com" }),
    ).rejects.toBeInstanceOf(EmailAlreadyInUseError);
  });

  it("recusa dados inválidos sem alterar o usuário", async () => {
    const { createUser, updateUser, getUser } = setup();
    const created = await createUser.execute({ name: "Ana", email: "ana@exemplo.com" });

    await expect(updateUser.execute(created.id, { name: "1", email: "x" })).rejects.toBeInstanceOf(
      ValidationError,
    );
    expect(await getUser.execute(created.id)).toEqual(created);
  });

  it.each([MISSING_ID, "id-invalido"])("lança UserNotFoundError para %j", async (id) => {
    await expect(
      setup().updateUser.execute(id, { name: "Ana", email: "ana@exemplo.com" }),
    ).rejects.toBeInstanceOf(UserNotFoundError);
  });
});

describe("DeleteUser", () => {
  it("remove o usuário", async () => {
    const { createUser, deleteUser, listUsers } = setup();
    const created = await createUser.execute({ name: "Ana", email: "ana@exemplo.com" });

    await deleteUser.execute(created.id);

    expect(await listUsers.execute()).toEqual([]);
  });

  it("libera o e-mail para novo cadastro depois de remover", async () => {
    const { createUser, deleteUser } = setup();
    const created = await createUser.execute({ name: "Ana", email: "ana@exemplo.com" });
    await deleteUser.execute(created.id);
    await expect(createUser.execute({ name: "Ana", email: "ana@exemplo.com" })).resolves.toBeDefined();
  });

  it.each([MISSING_ID, "id-invalido"])("lança UserNotFoundError para %j", async (id) => {
    await expect(setup().deleteUser.execute(id)).rejects.toBeInstanceOf(UserNotFoundError);
  });
});
