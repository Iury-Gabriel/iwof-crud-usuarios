"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Alert } from "@/shared/ui/Alert";
import { Button, ButtonLink } from "@/shared/ui/Button";
import { EmptyState } from "@/shared/ui/EmptyState";
import { ListSkeleton } from "@/shared/ui/ListSkeleton";
import { ApiError } from "../api/api-error";
import { useUpdateUser, useUserQuery } from "../queries/users-queries";
import { UserForm } from "./UserForm";

export function EditUserPage({ id }: { id: string }) {
  const router = useRouter();
  const { data: user, isPending, error, refetch } = useUserQuery(id);
  const updateUser = useUpdateUser(id);

  const notFound = error instanceof ApiError && error.isNotFound;

  return (
    <section aria-labelledby="edit-user-heading">
      <p className="text-eyebrow mb-1 text-xs font-bold tracking-[0.16em] uppercase">Edição</p>
      <h1 id="edit-user-heading">
        Editar <span className="text-magenta font-extrabold">usuário</span>
      </h1>

      {isPending && <ListSkeleton label="Carregando usuário..." rows={2} />}

      {notFound && (
        <div className="mt-6">
          <EmptyState title="Usuário não encontrado" description="Ele pode ter sido removido.">
            <ButtonLink href="/">Voltar para a lista</ButtonLink>
          </EmptyState>
        </div>
      )}

      {error && !notFound && !user && (
        <div className="mt-6">
          <Alert>
            <p>{error.message}</p>
            <Button variant="secondary" onClick={() => void refetch()}>
              Tentar novamente
            </Button>
          </Alert>
        </div>
      )}

      {user && (
        <UserForm
          initialValues={{ name: user.name, email: user.email }}
          submitLabel="Salvar alterações"
          onSubmit={async (values) => {
            await updateUser.mutateAsync(values);
            toast.success("Usuário atualizado com sucesso.");
            router.push("/");
          }}
        />
      )}
    </section>
  );
}
