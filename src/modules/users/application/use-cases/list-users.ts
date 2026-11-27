import type { UserRepository } from "../../domain/user-repository";
import { toUserDTO, type UserDTO } from "../user-dto";

export class ListUsers {
  constructor(private readonly users: UserRepository) {}

  /** Devolve os usuários em ordem alfabética (pt-BR, ignorando acentos). */
  async execute(): Promise<UserDTO[]> {
    const users = await this.users.list();
    return users
      .map(toUserDTO)
      .sort((a, b) => a.name.localeCompare(b.name, "pt-BR", { sensitivity: "base" }));
  }
}
