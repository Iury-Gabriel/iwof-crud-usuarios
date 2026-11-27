import { z } from "zod";
import type { UserInput } from "../../domain/user";
import { InvalidRequestBodyError } from "./respond";

/**
 * Forma do corpo da requisição. Só garante que é um objeto JSON; as regras de cada campo ficam no domínio.
 * Campo ausente ou de tipo errado vira texto vazio e cai na validação normal ("Informe o nome.").
 */
const requestBodySchema = z.object({
  name: z.string().catch(""),
  email: z.string().catch(""),
});

/** Lê o corpo da requisição como `{ name, email }`. */
export async function readUserPayload(request: Request): Promise<UserInput> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new InvalidRequestBodyError();
  }

  const parsed = requestBodySchema.safeParse(body);
  if (!parsed.success) throw new InvalidRequestBodyError();
  return parsed.data;
}
