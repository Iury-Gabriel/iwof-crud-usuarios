import type { Email } from "./email";
import type { User } from "./user";

/**
 * Porta de persistência. O domínio e os casos de uso só conhecem este contrato,
 * então trocar o banco (ou usar uma versão em memória nos testes) não muda nenhuma regra.
 *
 * `insert` e `update` lançam `EmailAlreadyInUseError` se o e-mail já pertencer a outro usuário,
 * mesmo quando a duplicidade acontece entre a checagem e a gravação (corrida entre requisições).
 */
export interface UserRepository {
  list(): Promise<User[]>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: Email): Promise<User | null>;
  insert(user: User): Promise<void>;
  update(user: User): Promise<void>;
  /** Devolve `false` quando não havia usuário com esse id. */
  delete(id: string): Promise<boolean>;
}
