import type { PrismaClient } from "@/generated/prisma/client";
import {
  DatabaseUnavailableError,
  isConnectionError,
  isRecordNotFound,
  isUniqueViolation,
} from "@/shared/infrastructure/database-errors";
import type { Email } from "../domain/email";
import { EmailAlreadyInUseError, UserNotFoundError } from "../domain/errors";
import { User } from "../domain/user";
import type { UserRepository } from "../domain/user-repository";

interface UserRow {
  id: string;
  name: string;
  email: string;
}

const toDomain = (row: UserRow): User => User.restore(row.id, { name: row.name, email: row.email });

/** Converte erros técnicos do banco nos erros que o resto da aplicação entende. */
function translate(error: unknown): never {
  if (isUniqueViolation(error)) throw new EmailAlreadyInUseError();
  if (isRecordNotFound(error)) throw new UserNotFoundError();
  if (isConnectionError(error)) throw new DatabaseUnavailableError({ cause: error });
  throw error;
}

/** Roda uma operação do banco traduzindo os erros. */
async function run<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    return translate(error);
  }
}

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  list(): Promise<User[]> {
    return run(async () => {
      const rows = await this.prisma.user.findMany({ orderBy: { name: "asc" } });
      return rows.map(toDomain);
    });
  }

  findById(id: string): Promise<User | null> {
    return run(async () => {
      const row = await this.prisma.user.findUnique({ where: { id } });
      return row ? toDomain(row) : null;
    });
  }

  findByEmail(email: Email): Promise<User | null> {
    return run(async () => {
      const row = await this.prisma.user.findUnique({ where: { email: email.value } });
      return row ? toDomain(row) : null;
    });
  }

  insert(user: User): Promise<void> {
    return run(async () => {
      await this.prisma.user.create({
        data: { id: user.id, name: user.name.value, email: user.email.value },
      });
    });
  }

  update(user: User): Promise<void> {
    return run(async () => {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { name: user.name.value, email: user.email.value },
      });
    });
  }

  delete(id: string): Promise<boolean> {
    return run(async () => {
      const { count } = await this.prisma.user.deleteMany({ where: { id } });
      return count > 0;
    });
  }
}
