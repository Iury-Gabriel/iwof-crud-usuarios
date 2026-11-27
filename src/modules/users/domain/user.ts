import { Email, validateEmail } from "./email";
import { ValidationError, type FieldErrors } from "./errors";
import { UserName, validateName } from "./user-name";

/** Dados brutos de um usuário, como chegam da tela ou da API. */
export interface UserInput {
  name: string;
  email: string;
}

/** Validação de todos os campos de uma vez, para devolver todos os erros juntos. */
export function validateUserInput(input: UserInput): FieldErrors {
  const errors: FieldErrors = {};
  const nameError = validateName(input.name);
  const emailError = validateEmail(input.email);
  if (nameError) errors.name = nameError;
  if (emailError) errors.email = emailError;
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
