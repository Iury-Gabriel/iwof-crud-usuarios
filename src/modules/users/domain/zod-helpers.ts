import type { z } from "zod";

/** Mensagem do primeiro erro de um parse do Zod, ou `null` quando os dados são válidos. */
export function firstIssueMessage(result: z.ZodSafeParseResult<unknown>): string | null {
  if (result.success) return null;
  return result.error.issues[0]?.message ?? "Valor inválido.";
}
