import { ValidationError } from "./errors";

export const NAME_MIN_LENGTH = 2;
export const NAME_MAX_LENGTH = 100;

/** Começa com letra; depois aceita letras, acentos, espaço, apóstrofo, ponto e hífen (ex.: "D'Ávila Jr."). */
const ALLOWED_NAME = /^\p{L}[\p{L}\p{M}' .-]*$/u;

/** Remove espaços das pontas e junta espaços repetidos. */
export function normalizeName(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

/** Devolve a mensagem de erro do nome, ou `null` quando ele é válido. */
export function validateName(raw: string): string | null {
  const name = normalizeName(raw);

  if (name.length === 0) return "Informe o nome.";
  if (name.length < NAME_MIN_LENGTH) return `O nome precisa ter pelo menos ${NAME_MIN_LENGTH} letras.`;
  if (name.length > NAME_MAX_LENGTH) return `O nome pode ter no máximo ${NAME_MAX_LENGTH} caracteres.`;
  if (!ALLOWED_NAME.test(name)) {
    return "Use apenas letras, espaços, apóstrofo, ponto ou hífen. Números e símbolos não são aceitos.";
  }
  return null;
}

/** Value object: um nome já validado e normalizado. */
export class UserName {
  private constructor(readonly value: string) {}

  static create(raw: string): UserName {
    const error = validateName(raw);
    if (error) throw new ValidationError({ name: error });
    return new UserName(normalizeName(raw));
  }
}
