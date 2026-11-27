import { Email, EMAIL_MAX_LENGTH, normalizeEmail, validateEmail } from "@/modules/users/domain/email";
import { ValidationError } from "@/modules/users/domain/errors";

describe("normalizeEmail", () => {
  it("coloca em minúsculas e tira espaços das pontas", () => {
    expect(normalizeEmail("  Ana.Souza@Exemplo.COM ")).toBe("ana.souza@exemplo.com");
  });
});

describe("validateEmail", () => {
  it.each([
    "ana@exemplo.com",
    "ana.souza@exemplo.com.br",
    "ana+filtro@exemplo.com",
    "a_b-c@sub.dominio.org",
    "x@ab.co",
  ])("aceita %s", (email) => {
    expect(validateEmail(email)).toBeNull();
  });

  it.each([
    ["", "Informe o e-mail."],
    ["   ", "Informe o e-mail."],
    ["ana", "Falta o @"],
    ["ana.exemplo.com", "Falta o @"],
    ["ana@@exemplo.com", "só um @"],
    ["ana@b@exemplo.com", "só um @"],
    ["@exemplo.com", "antes do @"],
    ["ana@", "domínio depois do @"],
    ["ana@exemplo", "precisa de um ponto"],
    ["ana@exemplo..com", "pontos em excesso"],
    ["ana@.exemplo.com", "pontos em excesso"],
    ["ana@exemplo.com.", "pontos em excesso"],
    ["ana@-exemplo.com", "caracteres inválidos"],
    ["ana@exem plo.com", "espaços"],
    ["ana@exemplo.c", "final do domínio"],
    ["ana@exemplo.123", "final do domínio"],
    [".ana@exemplo.com", "pontos inválidos"],
    ["ana..souza@exemplo.com", "pontos inválidos"],
    ["an a@exemplo.com", "espaços"],
    ["ana(x)@exemplo.com", "caracteres ou pontos inválidos"],
  ])("rejeita %j com a mensagem certa", (email, messagePart) => {
    expect(validateEmail(email)).toContain(messagePart);
  });

  it("rejeita e-mail maior que o limite", () => {
    const tooLong = `${"a".repeat(EMAIL_MAX_LENGTH)}@exemplo.com`;
    expect(validateEmail(tooLong)).toContain("no máximo");
  });

  it("rejeita a parte local maior que 64 caracteres", () => {
    expect(validateEmail(`${"a".repeat(65)}@exemplo.com`)).toContain("64");
  });
});

describe("Email", () => {
  it("cria um e-mail normalizado", () => {
    expect(Email.create("  ANA@Exemplo.com ").value).toBe("ana@exemplo.com");
  });

  it("lança ValidationError com o erro do campo", () => {
    expect.assertions(2);
    try {
      Email.create("sem-arroba");
    } catch (error) {
      expect(error).toBeInstanceOf(ValidationError);
      expect((error as ValidationError).fieldErrors.email).toContain("@");
    }
  });
});
