import { EMAIL_MAX_LENGTH } from "@/modules/users/domain/email";
import { NAME_MAX_LENGTH } from "@/modules/users/domain/user-name";
import { maskEmail, maskName } from "@/modules/users/ui/masks/input-masks";

describe("maskName", () => {
  it("remove números e símbolos", () => {
    expect(maskName("Ana123 Sou@za!")).toBe("Ana Souza");
  });

  it("mantém acentos, apóstrofo, ponto e hífen", () => {
    expect(maskName("José D'Ávila Jr.-Neto")).toBe("José D'Ávila Jr.-Neto");
  });

  it("não deixa o nome começar com espaço, número ou símbolo", () => {
    expect(maskName("   Ana")).toBe("Ana");
    expect(maskName("12-.Ana")).toBe("Ana");
  });

  it("junta espaços repetidos, mas deixa o espaço do final para a pessoa continuar digitando", () => {
    expect(maskName("Ana    Souza")).toBe("Ana Souza");
    expect(maskName("Ana ")).toBe("Ana ");
  });

  it("corta no limite de caracteres, mesmo ao colar um texto enorme", () => {
    expect(maskName("a".repeat(500))).toHaveLength(NAME_MAX_LENGTH);
  });

  it("devolve vazio para texto sem letras", () => {
    expect(maskName("123 456 !!!")).toBe("");
  });
});

describe("maskEmail", () => {
  it("coloca em minúsculas", () => {
    expect(maskEmail("Ana@Exemplo.COM")).toBe("ana@exemplo.com");
  });

  it("remove qualquer espaço, inclusive no meio", () => {
    expect(maskEmail("  ana @ exemplo .com ")).toBe("ana@exemplo.com");
  });

  it("corta no limite de caracteres", () => {
    expect(maskEmail("a".repeat(500))).toHaveLength(EMAIL_MAX_LENGTH);
  });
});
