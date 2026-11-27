import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { Email } from "@/modules/users/domain/email";
import { EmailAlreadyInUseError } from "@/modules/users/domain/errors";
import { User } from "@/modules/users/domain/user";
import { PrismaUserRepository } from "@/modules/users/infrastructure/prisma-user-repository";
import { DatabaseUnavailableError } from "@/shared/infrastructure/database-errors";
import { getPrisma } from "@/shared/infrastructure/prisma";
import { countUsers } from "../support/test-database";

const repository = () => new PrismaUserRepository(getPrisma());
const newUser = (name: string, email: string) => User.create({ name, email });

describe("PrismaUserRepository (PostgreSQL real)", () => {
  it("grava e busca por id", async () => {
    const user = newUser("Ana Souza", "ana@exemplo.com");
    await repository().insert(user);

    const found = await repository().findById(user.id);
    expect(found?.id).toBe(user.id);
    expect(found?.name.value).toBe("Ana Souza");
    expect(found?.email.value).toBe("ana@exemplo.com");
  });

  it("devolve null quando o id não existe", async () => {
    expect(await repository().findById("00000000-0000-4000-8000-000000000000")).toBeNull();
  });

  it("busca por e-mail", async () => {
    await repository().insert(newUser("Ana", "ana@exemplo.com"));
    expect((await repository().findByEmail(Email.create("ana@exemplo.com")))?.name.value).toBe("Ana");
    expect(await repository().findByEmail(Email.create("outra@exemplo.com"))).toBeNull();
  });

  it("lista ordenado por nome", async () => {
    await repository().insert(newUser("Carla", "carla@exemplo.com"));
    await repository().insert(newUser("Ana", "ana@exemplo.com"));
    await repository().insert(newUser("Bruno", "bruno@exemplo.com"));

    expect((await repository().list()).map((user) => user.name.value)).toEqual(["Ana", "Bruno", "Carla"]);
  });

  it("atualiza nome e e-mail", async () => {
    const user = newUser("Ana", "ana@exemplo.com");
    await repository().insert(user);

    await repository().update(user.withChanges({ name: "Ana Paula", email: "ana.paula@exemplo.com" }));

    const found = await repository().findById(user.id);
    expect(found?.name.value).toBe("Ana Paula");
    expect(found?.email.value).toBe("ana.paula@exemplo.com");
  });

  it("remove e informa se havia algo para remover", async () => {
    const user = newUser("Ana", "ana@exemplo.com");
    await repository().insert(user);

    expect(await repository().delete(user.id)).toBe(true);
    expect(await repository().delete(user.id)).toBe(false);
    expect(await countUsers()).toBe(0);
  });

  it("a constraint única do banco barra e-mail repetido e vira EmailAlreadyInUseError", async () => {
    await repository().insert(newUser("Ana", "ana@exemplo.com"));
    await expect(repository().insert(newUser("Outra", "ana@exemplo.com"))).rejects.toBeInstanceOf(
      EmailAlreadyInUseError,
    );
    expect(await countUsers()).toBe(1);
  });

  it("barra e-mail repetido também na edição", async () => {
    await repository().insert(newUser("Ana", "ana@exemplo.com"));
    const bruno = newUser("Bruno", "bruno@exemplo.com");
    await repository().insert(bruno);

    await expect(
      repository().update(bruno.withChanges({ name: "Bruno", email: "ana@exemplo.com" })),
    ).rejects.toBeInstanceOf(EmailAlreadyInUseError);
  });

  it("duas gravações simultâneas do mesmo e-mail: só uma vence, a outra recebe EmailAlreadyInUseError", async () => {
    const results = await Promise.allSettled([
      repository().insert(newUser("Ana Um", "corrida@exemplo.com")),
      repository().insert(newUser("Ana Dois", "corrida@exemplo.com")),
    ]);

    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
    const rejected = results.find((result) => result.status === "rejected");
    expect((rejected as PromiseRejectedResult).reason).toBeInstanceOf(EmailAlreadyInUseError);
    expect(await countUsers()).toBe(1);
  });

  it("guarda nomes com acentos e caracteres especiais sem perder nada", async () => {
    const user = newUser("José D'Ávila Jr.", "jose@exemplo.com");
    await repository().insert(user);
    expect((await repository().findById(user.id))?.name.value).toBe("José D'Ávila Jr.");
  });

  it("traduz banco fora do ar para DatabaseUnavailableError", async () => {
    const offline = new PrismaClient({
      adapter: new PrismaPg({
        connectionString: "postgresql://postgres@127.0.0.1:1/inexistente",
        connectionTimeoutMillis: 1500,
      }),
    });
    try {
      await expect(new PrismaUserRepository(offline).list()).rejects.toBeInstanceOf(DatabaseUnavailableError);
    } finally {
      await offline.$disconnect();
    }
  });
});
