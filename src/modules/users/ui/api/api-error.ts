import type { FieldErrors } from "../../domain/errors";

/** Erro do cliente de API, já com uma mensagem pronta para mostrar à pessoa. */
export class ApiError extends Error {
  constructor(
    message: string,
    /** Status HTTP, ou 0 quando nem chegou a haver resposta (sem rede, timeout). */
    readonly status: number,
    readonly code?: string,
    readonly fieldErrors?: FieldErrors,
  ) {
    super(message);
    this.name = "ApiError";
  }

  get isNotFound() {
    return this.status === 404;
  }
}

/** Requisição cancelada de propósito (ex.: a tela foi fechada). Não deve virar mensagem de erro. */
export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}
