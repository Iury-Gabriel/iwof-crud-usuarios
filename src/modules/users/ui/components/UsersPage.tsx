"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Alert } from "@/shared/ui/Alert";
import { Button, ButtonLink } from "@/shared/ui/Button";
import { ConfirmDialog } from "@/shared/ui/ConfirmDialog";
import { EmptyState } from "@/shared/ui/EmptyState";
import { PlusIcon, UsersIllustration } from "@/shared/ui/Icons";
import { ListSkeleton } from "@/shared/ui/ListSkeleton";
import type { UserDTO } from "../../application/user-dto";
import { useDeleteUser, useUsersQuery } from "../queries/users-queries";
import { UserSearch } from "./UserSearch";
import { UserTable } from "./UserTable";

/** Ignora acentos e maiúsculas para a busca: "jose" encontra "José". */
function normalizeForSearch(text: string) {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export function UsersPage() {
  const { data, isPending, isError, error, refetch } = useUsersQuery();
  const deleteUser = useDeleteUser();

  const [query, setQuery] = useState("");
  const [userToRemove, setUserToRemove] = useState<UserDTO | null>(null);

  const users = useMemo(() => data ?? [], [data]);
  const visibleUsers = useMemo(() => {
    const term = normalizeForSearch(query.trim());
    if (!term) return users;
    return users.filter((user) => normalizeForSearch(`${user.name} ${user.email}`).includes(term));
  }, [users, query]);

  function confirmRemoval() {
    if (!userToRemove) return;
    const { id, name } = userToRemove;
    setUserToRemove(null);
    deleteUser.mutate(id, {
      onSuccess: () => toast.success(`Usuário ${name} removido.`),
      onError: (failure) => toast.error(failure.message),
    });
  }

  const total = users.length;
  const subtitle = isPending
    ? "Gerencie as pessoas cadastradas"
    : total === 1
      ? "1 pessoa cadastrada"
      : `${total} pessoas cadastradas`;

  return (
    <section aria-labelledby="users-heading">
      <div className="bg-ink relative mb-6 flex flex-wrap items-end justify-between gap-6 overflow-hidden rounded-[28px] p-8 text-white max-sm:p-6">
        {/* Círculos decorativos: discretos no celular, para não cobrir o texto, e vivos em telas largas. */}
        <span
          aria-hidden="true"
          className="bg-magenta pointer-events-none absolute -top-[90px] -right-[70px] size-[220px] rounded-full opacity-20 md:-top-20 md:-right-[60px] md:size-60 md:opacity-95"
        />
        <span
          aria-hidden="true"
          className="bg-lime pointer-events-none absolute -right-0 -bottom-20 size-[130px] rounded-full opacity-20 md:right-[110px] md:-bottom-[70px] md:opacity-95"
        />
        <div className="relative">
          <p className="mb-1 text-xs font-bold tracking-[0.16em] text-yellow uppercase">Diretório</p>
          <h1 id="users-heading">
            Gerencie seus <span className="text-magenta font-extrabold">usuários</span>
          </h1>
          <p className="mt-2 text-white/70">{subtitle}</p>
        </div>
        <ButtonLink href="/users/new" className="relative max-sm:w-full">
          <PlusIcon />
          Novo usuário
        </ButtonLink>
      </div>

      {isPending && <ListSkeleton label="Carregando usuários..." />}

      {isError && !data && (
        <Alert>
          <p>{error.message}</p>
          <Button variant="secondary" onClick={() => void refetch()}>
            Tentar novamente
          </Button>
        </Alert>
      )}

      {data && total === 0 && (
        <EmptyState
          illustration={<UsersIllustration />}
          title="Nenhum usuário cadastrado ainda"
          description="Comece adicionando a primeira pessoa."
        >
          <ButtonLink href="/users/new">
            <PlusIcon />
            Cadastrar o primeiro usuário
          </ButtonLink>
        </EmptyState>
      )}

      {data && total > 0 && (
        <>
          <UserSearch value={query} onChange={setQuery} />

          {visibleUsers.length === 0 ? (
            <EmptyState
              title="Nenhum resultado"
              description={`Não encontramos ninguém para “${query.trim()}”.`}
            >
              <Button variant="secondary" onClick={() => setQuery("")}>
                Limpar busca
              </Button>
            </EmptyState>
          ) : (
            <UserTable users={visibleUsers} onRemove={setUserToRemove} />
          )}
        </>
      )}

      {userToRemove && (
        <ConfirmDialog
          title="Remover usuário?"
          description={`${userToRemove.name} (${userToRemove.email}) será removido. Essa ação não pode ser desfeita.`}
          confirmLabel="Remover"
          onConfirm={confirmRemoval}
          onCancel={() => setUserToRemove(null)}
        />
      )}
    </section>
  );
}
