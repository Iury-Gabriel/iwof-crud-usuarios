import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

/** Usuários de exemplo. Rodar o seed várias vezes não duplica nada (upsert por e-mail). */
const SAMPLE_USERS = [
  { name: "Ana Souza", email: "ana.souza@exemplo.com" },
  { name: "Bruno Lima", email: "bruno.lima@exemplo.com" },
  { name: "Carla Mendes", email: "carla.mendes@exemplo.com" },
];

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL não está definida. Veja o .env.example.");

  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  try {
    for (const user of SAMPLE_USERS) {
      await prisma.user.upsert({ where: { email: user.email }, update: { name: user.name }, create: user });
    }
    console.log(`Seed concluído: ${SAMPLE_USERS.length} usuários de exemplo.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
