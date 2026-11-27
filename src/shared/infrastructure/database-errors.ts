/** O banco de dados não respondeu (fora do ar, rede, credencial). Vira HTTP 503 na API. */
export class DatabaseUnavailableError extends Error {
  constructor(options?: { cause?: unknown }) {
    super("Não foi possível acessar o banco de dados.", options);
    this.name = "DatabaseUnavailableError";
  }
}

/** Códigos de erro do Prisma que indicam falha de conexão (P1xxx) ou timeout de pool (P2024). */
const CONNECTION_CODES = new Set([
  "P1000",
  "P1001",
  "P1002",
  "P1003",
  "P1008",
  "P1010",
  "P1011",
  "P1017",
  "P2024",
]);
const CONNECTION_MESSAGE =
  /ECONNREFUSED|ECONNRESET|ETIMEDOUT|ENOTFOUND|connection (terminated|refused|timeout)|Can't reach database|password authentication failed|terminating connection/i;

function errorCode(error: unknown): string | undefined {
  return typeof error === "object" && error !== null && "code" in error
    ? String((error as { code: unknown }).code)
    : undefined;
}

export function isUniqueViolation(error: unknown): boolean {
  return errorCode(error) === "P2002";
}

export function isRecordNotFound(error: unknown): boolean {
  return errorCode(error) === "P2025";
}

export function isConnectionError(error: unknown): boolean {
  const code = errorCode(error);
  if (code && CONNECTION_CODES.has(code)) return true;
  if (error instanceof Error && error.name === "PrismaClientInitializationError") return true;
  return error instanceof Error && CONNECTION_MESSAGE.test(error.message);
}
