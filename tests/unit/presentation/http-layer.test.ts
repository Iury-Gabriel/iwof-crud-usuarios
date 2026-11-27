// @vitest-environment node
import { NextResponse } from "next/server";
import { EmailAlreadyInUseError, UserNotFoundError, ValidationError } from "@/modules/users/domain/errors";
import { readUserPayload } from "@/modules/users/presentation/http/read-user-payload";
import { InvalidRequestBodyError, respond } from "@/modules/users/presentation/http/respond";
import { DatabaseUnavailableError } from "@/shared/infrastructure/database-errors";

const jsonRequest = (body: string) => new Request("http://localhost/api/users", { method: "POST", body });

describe("readUserPayload", () => {
  it("lê name e email do corpo", async () => {
    const payload = await readUserPayload(jsonRequest('{"name":"Ana","email":"ana@exemplo.com"}'));
    expect(payload).toEqual({ name: "Ana", email: "ana@exemplo.com" });
  });

  it("trata campos ausentes ou de tipo errado como texto vazio", async () => {
    expect(await readUserPayload(jsonRequest('{"name":123}'))).toEqual({ name: "", email: "" });
  });

  it.each(["", "{nao-e-json", "null", "[]", '"texto"', "42"])("recusa o corpo %j", async (body) => {
    await expect(readUserPayload(jsonRequest(body))).rejects.toBeInstanceOf(InvalidRequestBodyError);
  });
});

describe("respond", () => {
  const run = (error: unknown) =>
    respond(async () => {
      throw error;
    });

  it("devolve o handler quando não há erro", async () => {
    const response = await respond(async () => NextResponse.json({ ok: true }, { status: 201 }));
    expect(response.status).toBe(201);
  });

  it("ValidationError vira 400 com erros por campo", async () => {
    const response = await run(new ValidationError({ name: "ruim" }));
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: { code: "VALIDATION_ERROR", fieldErrors: { name: "ruim" } },
    });
  });

  it("corpo inválido vira 400", async () => {
    const response = await run(new InvalidRequestBodyError());
    expect(response.status).toBe(400);
    expect((await response.json()).error.code).toBe("INVALID_REQUEST_BODY");
  });

  it("UserNotFoundError vira 404", async () => {
    const response = await run(new UserNotFoundError());
    expect(response.status).toBe(404);
  });

  it("EmailAlreadyInUseError vira 409 com o campo e-mail", async () => {
    const response = await run(new EmailAlreadyInUseError());
    expect(response.status).toBe(409);
    expect((await response.json()).error.fieldErrors.email).toBeDefined();
  });

  it("banco indisponível vira 503 com mensagem amigável e sem vazar detalhes", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await run(new DatabaseUnavailableError({ cause: new Error("senha do banco: segredo") }));
    expect(response.status).toBe(503);
    const text = JSON.stringify(await response.json());
    expect(text).toContain("DATABASE_UNAVAILABLE");
    expect(text).not.toContain("segredo");
  });

  it("erro desconhecido vira 500 sem vazar detalhes", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await run(new Error("detalhe interno secreto"));
    expect(response.status).toBe(500);
    expect(JSON.stringify(await response.json())).not.toContain("secreto");
  });
});
