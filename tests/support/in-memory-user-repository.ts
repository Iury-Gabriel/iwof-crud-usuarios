import type { Email } from "@/modules/users/domain/email";
import { EmailAlreadyInUseError } from "@/modules/users/domain/errors";
import type { User } from "@/modules/users/domain/user";
import type { UserRepository } from "@/modules/users/domain/user-repository";

/** Repositório em memória só para testes unitários dos casos de uso (sem banco). */
export class InMemoryUserRepository implements UserRepository {
  private readonly store = new Map<string, User>();

  async list() {
    return [...this.store.values()];
  }

  async findById(id: string) {
    return this.store.get(id) ?? null;
  }

  async findByEmail(email: Email) {
    return [...this.store.values()].find((user) => user.email.value === email.value) ?? null;
  }

  async insert(user: User) {
    this.assertEmailIsFree(user);
    this.store.set(user.id, user);
  }

  async update(user: User) {
    this.assertEmailIsFree(user);
    this.store.set(user.id, user);
  }

  async delete(id: string) {
    return this.store.delete(id);
  }

  /** Imita a constraint única do banco. */
  private assertEmailIsFree(user: User) {
    for (const other of this.store.values()) {
      if (other.id !== user.id && other.email.value === user.email.value) throw new EmailAlreadyInUseError();
    }
  }
}
