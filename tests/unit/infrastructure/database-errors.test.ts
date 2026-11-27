import {
  isConnectionError,
  isRecordNotFound,
  isUniqueViolation,
} from "@/shared/infrastructure/database-errors";

const withCode = (code: string) => Object.assign(new Error("erro"), { code });

describe("classificação de erros do banco", () => {
  it("reconhece violação de unicidade (P2002)", () => {
    expect(isUniqueViolation(withCode("P2002"))).toBe(true);
    expect(isUniqueViolation(withCode("P2025"))).toBe(false);
    expect(isUniqueViolation(new Error("x"))).toBe(false);
    expect(isUniqueViolation("texto")).toBe(false);
  });

  it("reconhece registro não encontrado (P2025)", () => {
    expect(isRecordNotFound(withCode("P2025"))).toBe(true);
    expect(isRecordNotFound(withCode("P2002"))).toBe(false);
  });

  it.each(["P1001", "P1002", "P1017", "P2024"])("trata o código %s como falha de conexão", (code) => {
    expect(isConnectionError(withCode(code))).toBe(true);
  });

  it.each([
    "connect ECONNREFUSED 127.0.0.1:5432",
    "Can't reach database server at localhost:5432",
    "password authentication failed for user",
    "Connection terminated unexpectedly",
  ])("trata a mensagem %j como falha de conexão", (message) => {
    expect(isConnectionError(new Error(message))).toBe(true);
  });

  it("reconhece o erro de inicialização do Prisma pelo nome", () => {
    const error = new Error("falhou");
    error.name = "PrismaClientInitializationError";
    expect(isConnectionError(error)).toBe(true);
  });

  it("não confunde erro comum com falha de conexão", () => {
    expect(isConnectionError(new Error("valor inválido"))).toBe(false);
    expect(isConnectionError(withCode("P2002"))).toBe(false);
    expect(isConnectionError(undefined)).toBe(false);
  });
});
