/** Mensagem de erro por campo do usuário. */
export type FieldErrors = Partial<Record<"name" | "email", string>>;

/** Base de todos os erros de regra de negócio. Cada um tem um código estável para a API. */
export abstract class DomainError extends Error {
  abstract readonly code: string;

  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class ValidationError extends DomainError {
  readonly code = "VALIDATION_ERROR";

  constructor(readonly fieldErrors: FieldErrors) {
    super("Os dados enviados são inválidos.");
  }
}

export class UserNotFoundError extends DomainError {
  readonly code = "USER_NOT_FOUND";

  constructor() {
    super("Usuário não encontrado. Ele pode ter sido removido.");
  }
}

export class EmailAlreadyInUseError extends DomainError {
  readonly code = "EMAIL_ALREADY_IN_USE";
  readonly fieldErrors: FieldErrors = { email: "Já existe um usuário com este e-mail." };

  constructor() {
    super("Já existe um usuário com este e-mail.");
  }
}
