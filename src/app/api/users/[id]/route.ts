import { NextResponse } from "next/server";
import { getUserUseCases } from "@/modules/users/infrastructure/container";
import { readUserPayload } from "@/modules/users/presentation/http/read-user-payload";
import { respond } from "@/modules/users/presentation/http/respond";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

/** GET /api/users/:id: busca um usuário. */
export function GET(_request: Request, { params }: RouteContext) {
  return respond(async () => {
    const { id } = await params;
    return NextResponse.json(await getUserUseCases().getUser.execute(id));
  });
}

/** PUT /api/users/:id: edita um usuário. */
export function PUT(request: Request, { params }: RouteContext) {
  return respond(async () => {
    const { id } = await params;
    const input = await readUserPayload(request);
    return NextResponse.json(await getUserUseCases().updateUser.execute(id, input));
  });
}

/** DELETE /api/users/:id: remove um usuário. */
export function DELETE(_request: Request, { params }: RouteContext) {
  return respond(async () => {
    const { id } = await params;
    await getUserUseCases().deleteUser.execute(id);
    return new NextResponse(null, { status: 204 });
  });
}
