import { EMAIL_MAX_LENGTH } from "../../domain/email";
import { NAME_MAX_LENGTH } from "../../domain/user-name";

/**
 * Máscaras dos campos: limpam o que a pessoa digita ou cola, em tempo real.
 * São uma ajuda de uso. A validação de verdade continua no domínio (e no servidor).
 */

/** Nome: só letras, espaço, apóstrofo, ponto e hífen. Começa com letra, sem espaços duplos, até 100 caracteres. */
export function maskName(raw: string): string {
  return raw
    .replace(/[^\p{L}\p{M}' .-]/gu, "")
    .replace(/^[^\p{L}]+/u, "")
    .replace(/ {2,}/g, " ")
    .slice(0, NAME_MAX_LENGTH);
}

/** E-mail: sem espaços, em minúsculas, até 254 caracteres. */
export function maskEmail(raw: string): string {
  return raw.replace(/\s+/g, "").toLowerCase().slice(0, EMAIL_MAX_LENGTH);
}
