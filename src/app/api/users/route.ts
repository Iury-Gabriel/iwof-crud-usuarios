import { NextResponse } from "next/server";
import { getUserUseCases } from "@/modules/users/infrastructure/container";
import { readUserPayload } from "@/modules/users/presentation/http/read-user-payload";
import { respond } from "@/modules/users/presentation/http/respond";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/users: lista os usuários. */
export function GET() {
  return respond(async () => NextResponse.json(await getUserUseCases().listUsers.execute()));
}

/** POST /api/users: cadastra um usuário. */
export function POST(request: Request) {
  return respond(async () => {
    const input = await readUserPayload(request);
    const user = await getUserUseCases().createUser.execute(input);
    return NextResponse.json(user, { status: 201, headers: { Location: `/api/users/${user.id}` } });
  });
}
