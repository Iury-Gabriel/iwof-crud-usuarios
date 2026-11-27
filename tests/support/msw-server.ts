import { setupServer } from "msw/node";

/** O fetch do Node não aceita URL relativa, então os testes apontam a API para esta origem. */
export const API_ORIGIN = "http://localhost:3000";

/** Servidor MSW: intercepta as requisições HTTP dos testes e responde com o que cada teste definir. */
export const server = setupServer();
