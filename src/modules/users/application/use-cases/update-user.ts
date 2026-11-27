import { EmailAlreadyInUseError, UserNotFoundError } from "../../domain/errors";
import { isValidUserId, type UserInput } from "../../domain/user";
import type { UserRepository } from "../../domain/user-repository";
import { toUserDTO, type UserDTO } from "../user-dto";

export class UpdateUser {
  constructor(private readonly users: UserRepository) {}

  async execute(id: string, input: UserInput): Promise<UserDTO> {
    if (!isValidUserId(id)) throw new UserNotFoundError();

    const current = await this.users.findById(id);
    if (!current) throw new UserNotFoundError();

    const updated = current.withChanges(input);

    // O usuário pode manter o próprio e-mail; só conflita com o de outra pessoa.
    const owner = await this.users.findByEmail(updated.email);
    if (owner && owner.id !== id) throw new EmailAlreadyInUseError();

    await this.users.update(updated);
    return toUserDTO(updated);
  }
}
