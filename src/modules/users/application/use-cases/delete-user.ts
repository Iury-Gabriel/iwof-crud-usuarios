import { UserNotFoundError } from "../../domain/errors";
import { isValidUserId } from "../../domain/user";
import type { UserRepository } from "../../domain/user-repository";

export class DeleteUser {
  constructor(private readonly users: UserRepository) {}

  async execute(id: string): Promise<void> {
    if (!isValidUserId(id)) throw new UserNotFoundError();

    const deleted = await this.users.delete(id);
    if (!deleted) throw new UserNotFoundError();
  }
}
