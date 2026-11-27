import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // As migrações usam a conexão direta (sem pool) quando ela existe, porque bancos com pool de
    // conexões (ex.: Neon) não aceitam migrar pelo pool. A integração da Neon na Vercel já define
    // DATABASE_URL_UNPOOLED. A aplicação usa sempre DATABASE_URL.
    url: process.env["DIRECT_URL"] ?? process.env["DATABASE_URL_UNPOOLED"] ?? process.env["DATABASE_URL"],
  },
});
