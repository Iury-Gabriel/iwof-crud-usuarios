import type { UserInput } from "../../domain/user";
import { InvalidRequestBodyError } from "./respond";

/**
 * Lê o corpo da requisição como `{ name, email }`.
 * Só garante a forma (objeto JSON); as regras de cada campo ficam no domínio.
 */
export async function readUserPayload(request: Request): Promise<UserInput> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new InvalidRequestBodyError();
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) throw new InvalidRequestBodyError();

  const { name, email } = body as Record<string, unknown>;
  // Campo ausente ou de tipo errado vira texto vazio e cai na validação normal ("Informe o nome.").
  return {
    name: typeof name === "string" ? name : "",
    email: typeof email === "string" ? email : "",
  };
}
