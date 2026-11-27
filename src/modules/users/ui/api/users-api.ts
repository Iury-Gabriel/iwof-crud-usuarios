import type { UserDTO } from "../../application/user-dto";
import type { UserInput } from "../../domain/user";
import type { ApiErrorBody } from "../../presentation/http/api-error-body";
import { ApiError } from "./api-error";

export const REQUEST_TIMEOUT_MS = 10_000;

const MESSAGES = {
  offline: "Você está sem conexão com a internet. Verifique a rede e tente novamente.",
  network: "Não foi possível conectar ao servidor. Tente novamente em instantes.",
  timeout: "O servidor demorou demais para responder. Tente novamente.",
  server: "O servidor encontrou um problema. Tente novamente em instantes.",
  unexpected: "Recebemos uma resposta inesperada do servidor. Tente novamente.",
  generic: "Algo deu errado. Tente novamente.",
} as const;

async function readErrorBody(response: Response): Promise<ApiErrorBody["error"] | undefined> {
  try {
    const body = (await response.json()) as Partial<ApiErrorBody>;
    return body.error;
  } catch {
    return undefined; // resposta sem JSON (ex.: página de erro de proxy)
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const signal = init.signal
    ? AbortSignal.any([init.signal, AbortSignal.timeout(REQUEST_TIMEOUT_MS)])
    : AbortSignal.timeout(REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      signal,
      headers: { "Content-Type": "application/json", ...init.headers },
    });
  } catch (error) {
    if (init.signal?.aborted) throw error; // cancelado pelo chamador: deixa passar
    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new ApiError(MESSAGES.timeout, 0, "TIMEOUT");
    }
    const offline = typeof navigator !== "undefined" && navigator.onLine === false;
    throw new ApiError(offline ? MESSAGES.offline : MESSAGES.network, 0, "NETWORK_ERROR");
  }

  if (!response.ok) {
    const body = await readErrorBody(response);
    const fallback = response.status >= 500 ? MESSAGES.server : MESSAGES.generic;
    throw new ApiError(body?.message ?? fallback, response.status, body?.code, body?.fieldErrors);
  }

  if (response.status === 204) return undefined as T;

  try {
    return (await response.json()) as T;
  } catch {
    throw new ApiError(MESSAGES.unexpected, response.status, "INVALID_RESPONSE");
  }
}

const userPath = (id: string) => `/api/users/${encodeURIComponent(id)}`;
const json = (input: UserInput) => JSON.stringify(input);

/** Cliente tipado da API de usuários. É o único lugar da interface que conhece as URLs. */
export const usersApi = {
  list: (options?: { signal?: AbortSignal }) =>
    request<UserDTO[]>("/api/users", { cache: "no-store", signal: options?.signal }),

  get: (id: string, options?: { signal?: AbortSignal }) =>
    request<UserDTO>(userPath(id), { cache: "no-store", signal: options?.signal }),

  create: (input: UserInput) => request<UserDTO>("/api/users", { method: "POST", body: json(input) }),

  update: (id: string, input: UserInput) =>
    request<UserDTO>(userPath(id), { method: "PUT", body: json(input) }),

  remove: (id: string) => request<void>(userPath(id), { method: "DELETE" }),
};
