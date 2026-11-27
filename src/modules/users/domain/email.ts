import { z } from "zod";
import { ValidationError } from "./errors";
import { firstIssueMessage } from "./zod-helpers";

export const EMAIL_MAX_LENGTH = 254;

const LOCAL_PART_CHARS = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/;
const DOMAIN_LABEL = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/;

/** Minúsculas e sem espaços nas pontas: "  Ana@Exemplo.COM " vira "ana@exemplo.com". */
export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

/**
 * Regras do e-mail (já normalizado), da mais básica para a mais específica.
 * Devolve a mensagem da primeira regra quebrada, para a pessoa saber exatamente o que corrigir.
 */
function emailRuleError(email: string): string | null {
  if (email.length === 0) return "Informe o e-mail.";
  if (email.length > EMAIL_MAX_LENGTH) return `O e-mail pode ter no máximo ${EMAIL_MAX_LENGTH} caracteres.`;
  if (/\s/.test(email)) return "O e-mail não pode ter espaços.";

  const atCount = email.split("@").length - 1;
  if (atCount === 0) return "Falta o @ no e-mail (ex.: nome@exemplo.com).";
  if (atCount > 1) return "O e-mail pode ter só um @.";

  const [local = "", domain = ""] = email.split("@");
  if (local.length === 0) return "Digite o que vem antes do @ (ex.: nome@exemplo.com).";
  if (domain.length === 0) return "Digite o domínio depois do @ (ex.: nome@exemplo.com).";

  if (local.length > 64) return "A parte antes do @ pode ter no máximo 64 caracteres.";
  if (!LOCAL_PART_CHARS.test(local) || local.startsWith(".") || local.endsWith(".") || local.includes("..")) {
    return "A parte antes do @ tem caracteres ou pontos inválidos.";
  }

  if (!domain.includes(".")) return "O domínio precisa de um ponto (ex.: exemplo.com).";

  const labels = domain.split(".");
  if (labels.some((label) => label.length === 0)) return "O domínio tem pontos em excesso.";
  if (!labels.every((label) => DOMAIN_LABEL.test(label))) return "O domínio tem caracteres inválidos.";

  const topLevel = labels[labels.length - 1] ?? "";
  if (!/^[a-z]{2,}$/.test(topLevel)) return "O final do domínio é inválido (ex.: .com, .com.br).";

  return null;
}

/** Schema do e-mail: normaliza (minúsculas e sem espaços nas pontas) e depois aplica as regras. */
export const emailSchema = z
  .string({ error: "Informe o e-mail." })
  .transform(normalizeEmail)
  .pipe(
    z.string().superRefine((email, ctx) => {
      const message = emailRuleError(email);
      if (message) ctx.addIssue({ code: "custom", message });
    }),
  );

/** Devolve a mensagem de erro do e-mail, ou `null` quando ele é válido. */
export function validateEmail(raw: string): string | null {
  return firstIssueMessage(emailSchema.safeParse(raw));
}

/** Value object: um e-mail já validado e normalizado. */
export class Email {
  private constructor(readonly value: string) {}

  static create(raw: string): Email {
    const result = emailSchema.safeParse(raw);
    if (!result.success) throw new ValidationError({ email: firstIssueMessage(result) ?? undefined });
    return new Email(result.data);
  }
}
