import type { User } from "../domain/user";

/** Formato público do usuário: é o que a API devolve e o que as telas consomem. */
export interface UserDTO {
  id: string;
  name: string;
  email: string;
}

export function toUserDTO(user: User): UserDTO {
  return { id: user.id, name: user.name.value, email: user.email.value };
}
