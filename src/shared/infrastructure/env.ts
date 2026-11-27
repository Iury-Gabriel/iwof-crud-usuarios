import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z
    .string({ error: "A variável de ambiente DATABASE_URL não está definida. Veja o .env.example." })
    .min(1, "A variável de ambiente DATABASE_URL está vazia. Veja o .env.example.")
    .refine(
      (url) => url.startsWith("postgresql://") || url.startsWith("postgres://"),
      "DATABASE_URL precisa ser uma URL do PostgreSQL (postgresql://...).",
    ),
});

/** Lê e valida as variáveis de ambiente. Falha cedo, com uma mensagem clara, se algo estiver errado. */
export function getEnv() {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    throw new Error(result.error.issues.map((issue) => issue.message).join(" "));
  }
  return result.data;
}
