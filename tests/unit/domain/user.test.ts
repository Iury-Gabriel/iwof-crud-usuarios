import { ValidationError } from "@/modules/users/domain/errors";
import { isValidUserId, User, validateUserInput } from "@/modules/users/domain/user";

const valid = { name: "Ana Souza", email: "ana@exemplo.com" };

describe("validateUserInput", () => {
  it("não devolve erros para dados válidos", () => {
    expect(validateUserInput(valid)).toEqual({});
  });

  it("devolve os erros de todos os campos de uma vez", () => {
    const errors = validateUserInput({ name: "", email: "ruim" });
    expect(Object.keys(errors).sort()).toEqual(["email", "name"]);
  });
});

describe("isValidUserId", () => {
  it("aceita um UUID", () => {
    expect(isValidUserId("2f6f0d0e-6d41-4c0a-9d0a-5c7c3d1c0001")).toBe(true);
  });

  it.each(["", "abc", "123", "2f6f0d0e-6d41-4c0a-9d0a", "' OR 1=1 --", "../etc/passwd"])(
    "rejeita %j",
    (id) => {
      expect(isValidUserId(id)).toBe(false);
    },
  );
});

describe("User", () => {
  it("cria com id gerado e dados normalizados", () => {
    const user = User.create({ name: "  Ana  Souza ", email: " ANA@exemplo.com " });
    expect(isValidUserId(user.id)).toBe(true);
    expect(user.name.value).toBe("Ana Souza");
    expect(user.email.value).toBe("ana@exemplo.com");
  });

  it("gera ids diferentes a cada criação", () => {
    expect(User.create(valid).id).not.toBe(User.create(valid).id);
  });

  it("lança ValidationError com todos os campos inválidos", () => {
    expect.assertions(3);
    try {
      User.create({ name: "1", email: "x" });
    } catch (error) {
      expect(error).toBeInstanceOf(ValidationError);
      expect((error as ValidationError).fieldErrors.name).toBeDefined();
      expect((error as ValidationError).fieldErrors.email).toBeDefined();
    }
  });

  it("restaura um usuário já salvo mantendo o id", () => {
    const id = "2f6f0d0e-6d41-4c0a-9d0a-5c7c3d1c0001";
    expect(User.restore(id, valid).id).toBe(id);
  });

  it("withChanges troca os dados mas preserva o id", () => {
    const user = User.create(valid);
    const changed = user.withChanges({ name: "Ana Paula", email: "ana.paula@exemplo.com" });
    expect(changed.id).toBe(user.id);
    expect(changed.name.value).toBe("Ana Paula");
    expect(user.name.value).toBe("Ana Souza"); // o original não muda
  });

  it("withChanges valida os novos dados", () => {
    expect(() => User.create(valid).withChanges({ name: "Ana", email: "ruim" })).toThrow(ValidationError);
  });
});
