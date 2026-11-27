import "dotenv/config";
import { Client } from "pg";

/**
 * Banco usado pelos testes de integração e e2e.
 * Trava de segurança: o nome do banco precisa terminar em `_test`, para nunca limpar o banco de desenvolvimento.
 */
export function getTestDatabaseUrl(): string {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) throw new Error("TEST_DATABASE_URL não está definida. Veja o .env.example.");

  const databaseName = new URL(url).pathname.replace("/", "");
  if (!databaseName.endsWith("_test")) {
    throw new Error(
      `Por segurança, o banco de testes precisa terminar em "_test" (recebido: "${databaseName}").`,
    );
  }
  return url;
}

async function withClient<T>(action: (client: Client) => Promise<T>): Promise<T> {
  const client = new Client({ connectionString: getTestDatabaseUrl() });
  await client.connect();
  try {
    return await action(client);
  } finally {
    await client.end();
  }
}

/** Apaga todos os usuários do banco de testes. */
export function clearUsers(): Promise<void> {
  return withClient(async (client) => {
    await client.query("TRUNCATE TABLE users");
  });
}

/** Insere usuários direto no banco de testes (para montar o cenário de um teste). */
export function insertUsers(users: { name: string; email: string }[]): Promise<void> {
  return withClient(async (client) => {
    for (const user of users) {
      await client.query(
        "INSERT INTO users (id, name, email, updated_at) VALUES (gen_random_uuid(), $1, $2, now())",
        [user.name, user.email],
      );
    }
  });
}

export function countUsers(): Promise<number> {
  return withClient(async (client) => {
    const { rows } = await client.query<{ total: string }>("SELECT count(*) AS total FROM users");
    return Number(rows[0]?.total ?? 0);
  });
}
