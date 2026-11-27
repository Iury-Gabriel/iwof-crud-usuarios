import { z } from "zod";
import { Email, emailSchema } from "./email";
import { ValidationError, type FieldErrors } from "./errors";
import { nameSchema, UserName } from "./user-name";

/**
 * Schema único dos dados de um usuário. É a fonte da verdade: a API valida com ele,
 * o formulário valida com ele (via React Hook Form) e o tipo `UserInput` sai dele.
 */
export const userInputSchema = z.object({
  name: nameSchema,
  email: emailSchema,
});

/** Dados brutos de um usuário, como chegam da tela ou da API (antes de normalizar). */
export type UserInput = z.input<typeof userInputSchema>;

/** Valida todos os campos de uma vez e devolve o primeiro erro de cada campo. */
export function validateUserInput(input: UserInput): FieldErrors {
  const result = userInputSchema.safeParse(input);
  if (result.success) return {};

  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if ((field === "name" || field === "email") && !errors[field]) errors[field] = issue.message;
  }
  return errors;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUserId(id: string): boolean {
  return UUID.test(id);
}

/** Entidade de usuário. Só existe em estado válido: nome e e-mail já passaram pelas regras. */
export class User {
  private constructor(
    readonly id: string,
    readonly name: UserName,
    readonly email: Email,
  ) {}

  /** Cria um usuário novo, com id gerado. Lança `ValidationError` com todos os campos inválidos. */
  static create(input: UserInput): User {
    return User.build(crypto.randomUUID(), input);
  }

  /** Reconstrói um usuário já salvo (vindo do banco). */
  static restore(id: string, input: UserInput): User {
    return User.build(id, input);
  }

  /** Devolve uma cópia com os novos dados, mantendo o mesmo id. */
  withChanges(input: UserInput): User {
    return User.build(this.id, input);
  }

  private static build(id: string, input: UserInput): User {
    const errors = validateUserInput(input);
    if (Object.keys(errors).length > 0) throw new ValidationError(errors);
    return new User(id, UserName.create(input.name), Email.create(input.email));
  }
}
