import { z } from "zod";
import { ValidationError } from "./errors";
import { firstIssueMessage } from "./zod-helpers";

export const NAME_MIN_LENGTH = 2;
export const NAME_MAX_LENGTH = 100;

/** Começa com letra; depois aceita letras, acentos, espaço, apóstrofo, ponto e hífen (ex.: "D'Ávila Jr."). */
const ALLOWED_NAME = /^\p{L}[\p{L}\p{M}' .-]*$/u;

/** Remove espaços das pontas e junta espaços repetidos. */
export function normalizeName(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

/** Schema do nome: normaliza os espaços e depois aplica as regras, uma mensagem para cada regra. */
export const nameSchema = z
  .string({ error: "Informe o nome." })
  .transform(normalizeName)
  .pipe(
    z
      .string()
      .min(1, "Informe o nome.")
      .min(NAME_MIN_LENGTH, `O nome precisa ter pelo menos ${NAME_MIN_LENGTH} letras.`)
      .max(NAME_MAX_LENGTH, `O nome pode ter no máximo ${NAME_MAX_LENGTH} caracteres.`)
      .regex(
        ALLOWED_NAME,
        "Use apenas letras, espaços, apóstrofo, ponto ou hífen. Números e símbolos não são aceitos.",
      ),
  );

/** Devolve a mensagem de erro do nome, ou `null` quando ele é válido. */
export function validateName(raw: string): string | null {
  return firstIssueMessage(nameSchema.safeParse(raw));
}

/** Value object: um nome já validado e normalizado. */
export class UserName {
  private constructor(readonly value: string) {}

  static create(raw: string): UserName {
    const result = nameSchema.safeParse(raw);
    if (!result.success) throw new ValidationError({ name: firstIssueMessage(result) ?? undefined });
    return new UserName(result.data);
  }
}
