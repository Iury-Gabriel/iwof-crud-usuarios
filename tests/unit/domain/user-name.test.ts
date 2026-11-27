import { ValidationError } from "@/modules/users/domain/errors";
import { NAME_MAX_LENGTH, normalizeName, UserName, validateName } from "@/modules/users/domain/user-name";

describe("normalizeName", () => {
  it("tira espaços das pontas e junta espaços repetidos", () => {
    expect(normalizeName("  Maria   da   Silva ")).toBe("Maria da Silva");
  });
});

describe("validateName", () => {
  it.each(["Ana", "Ana Souza", "José Antônio", "D'Ávila Jr.", "Ana-Maria", "Åsa Müller", "李 雷"])(
    "aceita %s",
    (name) => {
      expect(validateName(name)).toBeNull();
    },
  );

  it("aceita exatamente o tamanho máximo", () => {
    expect(validateName("a".repeat(NAME_MAX_LENGTH))).toBeNull();
  });

  it.each([
    ["", "Informe o nome."],
    ["    ", "Informe o nome."],
    ["A", "pelo menos 2 letras"],
    ["Ana123", "apenas letras"],
    ["123", "apenas letras"],
    ["Ana_Souza", "apenas letras"],
    ["Ana@Souza", "apenas letras"],
    ["-Ana", "apenas letras"],
    ["'Ana", "apenas letras"],
  ])("rejeita %j", (name, messagePart) => {
    expect(validateName(name)?.toLowerCase()).toContain(messagePart.toLowerCase());
  });

  it("rejeita nome acima do limite", () => {
    expect(validateName("a".repeat(NAME_MAX_LENGTH + 1))).toContain("no máximo");
  });
});

describe("UserName", () => {
  it("guarda o nome normalizado", () => {
    expect(UserName.create("  Ana   Souza ").value).toBe("Ana Souza");
  });

  it("lança ValidationError para nome inválido", () => {
    expect(() => UserName.create("A")).toThrow(ValidationError);
  });
});
