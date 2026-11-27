import { NextResponse } from "next/server";
import { DatabaseUnavailableError } from "@/shared/infrastructure/database-errors";
import { EmailAlreadyInUseError, UserNotFoundError, ValidationError } from "../../domain/errors";
import type { ApiErrorBody } from "./api-error-body";

/** Requisição com corpo ausente, malformado ou que não é um objeto JSON. */
export class InvalidRequestBodyError extends Error {
  constructor() {
    super("O corpo da requisição deve ser um JSON com os campos name e email.");
    this.name = "InvalidRequestBodyError";
  }
}

function errorResponse(status: number, body: ApiErrorBody["error"]) {
  return NextResponse.json<ApiErrorBody>({ error: body }, { status });
}

/** Traduz cada tipo de erro da aplicação para o status HTTP e a mensagem corretos. */
function toErrorResponse(error: unknown): NextResponse {
  if (error instanceof ValidationError) {
    return errorResponse(400, { code: error.code, message: error.message, fieldErrors: error.fieldErrors });
  }
  if (error instanceof InvalidRequestBodyError) {
    return errorResponse(400, { code: "INVALID_REQUEST_BODY", message: error.message });
  }
  if (error instanceof UserNotFoundError) {
    return errorResponse(404, { code: error.code, message: error.message });
  }
  if (error instanceof EmailAlreadyInUseError) {
    return errorResponse(409, { code: error.code, message: error.message, fieldErrors: error.fieldErrors });
  }
  if (error instanceof DatabaseUnavailableError) {
    console.error("Banco de dados indisponível:", error.cause);
    return errorResponse(503, {
      code: "DATABASE_UNAVAILABLE",
      message: "O serviço está temporariamente indisponível. Tente novamente em instantes.",
    });
  }

  console.error("Erro inesperado na API:", error);
  return errorResponse(500, {
    code: "INTERNAL_ERROR",
    message: "Erro interno. Tente novamente em instantes.",
  });
}

/** Executa o handler da rota e garante que nenhuma falha escape sem resposta padronizada. */
export async function respond(handler: () => Promise<NextResponse>): Promise<NextResponse> {
  try {
    return await handler();
  } catch (error) {
    return toErrorResponse(error);
  }
}
