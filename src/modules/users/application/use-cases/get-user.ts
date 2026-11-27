import { UserNotFoundError } from "../../domain/errors";
import { isValidUserId } from "../../domain/user";
import type { UserRepository } from "../../domain/user-repository";
import { toUserDTO, type UserDTO } from "../user-dto";

export class GetUser {
  constructor(private readonly users: UserRepository) {}

  async execute(id: string): Promise<UserDTO> {
    if (!isValidUserId(id)) throw new UserNotFoundError();

    const user = await this.users.findById(id);
    if (!user) throw new UserNotFoundError();

    return toUserDTO(user);
  }
}
