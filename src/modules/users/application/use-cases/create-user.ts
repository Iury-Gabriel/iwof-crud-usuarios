import { EmailAlreadyInUseError } from "../../domain/errors";
import { User, type UserInput } from "../../domain/user";
import type { UserRepository } from "../../domain/user-repository";
import { toUserDTO, type UserDTO } from "../user-dto";

export class CreateUser {
  constructor(private readonly users: UserRepository) {}

  async execute(input: UserInput): Promise<UserDTO> {
    const user = User.create(input);

    if (await this.users.findByEmail(user.email)) throw new EmailAlreadyInUseError();

    await this.users.insert(user);
    return toUserDTO(user);
  }
}
