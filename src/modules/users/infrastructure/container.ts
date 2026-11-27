import { getPrisma } from "@/shared/infrastructure/prisma";
import { CreateUser } from "../application/use-cases/create-user";
import { DeleteUser } from "../application/use-cases/delete-user";
import { GetUser } from "../application/use-cases/get-user";
import { ListUsers } from "../application/use-cases/list-users";
import { UpdateUser } from "../application/use-cases/update-user";
import type { UserRepository } from "../domain/user-repository";
import { PrismaUserRepository } from "./prisma-user-repository";

/** Monta os casos de uso com um repositório. Os testes passam uma versão em memória. */
export function createUserUseCases(repository: UserRepository) {
  return {
    listUsers: new ListUsers(repository),
    getUser: new GetUser(repository),
    createUser: new CreateUser(repository),
    updateUser: new UpdateUser(repository),
    deleteUser: new DeleteUser(repository),
  };
}

/** Composição real da aplicação: casos de uso sobre o PostgreSQL via Prisma. */
export function getUserUseCases() {
  return createUserUseCases(new PrismaUserRepository(getPrisma()));
}
