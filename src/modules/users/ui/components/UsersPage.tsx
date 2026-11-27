"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ConfirmDialog } from "@/shared/ui/ConfirmDialog";
import { PlusIcon, UsersIllustration } from "@/shared/ui/Icons";
import type { UserDTO } from "../../application/user-dto";
import { usersApi } from "../api/users-api";
import { useTimedMessage } from "../hooks/use-timed-message";
import { useUsers } from "../hooks/use-users";
import { UserSearch } from "./UserSearch";
import { UserTable } from "./UserTable";

const FEEDBACK_MESSAGES: Record<string, string> = {
  created: "Usuário cadastrado com sucesso.",
  updated: "Usuário atualizado com sucesso.",
};

/** Ignora acentos e maiúsculas para a busca: "jose" encontra "José". */
function normalizeForSearch(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

export function UsersPage() {
  const router = useRouter();
  const feedbackKey = useSearchParams().get("feedback");

  const { state, reload, removeFromList } = useUsers();
  const { message, show: showMessage } = useTimedMessage(feedbackKey ? (FEEDBACK_MESSAGES[feedbackKey] ?? null) : null);

  const [query, setQuery] = useState("");
  const [userToRemove, setUserToRemove] = useState<UserDTO | null>(null);
  const [removing, setRemoving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Tira o parâmetro da URL para a mensagem não reaparecer ao recarregar a página.
  useEffect(() => {
    if (feedbackKey) router.replace("/", { scroll: false });
  }, [feedbackKey, router]);

  const users = useMemo(() => (state.status === "ready" ? state.users : []), [state]);
  const visibleUsers = useMemo(() => {
    const term = normalizeForSearch(query.trim());
    if (!term) return users;
    return users.filter((user) => normalizeForSearch(`${user.name} ${user.email}`).includes(term));
  }, [users, query]);

  async function confirmRemoval() {
    if (!userToRemove) return;
    setRemoving(true);
    setActionError(null);
    try {
      await usersApi.remove(userToRemove.id);
      removeFromList(userToRemove.id);
      showMessage(`Usuário ${userToRemove.name} removido.`);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Não foi possível remover o usuário.");
    } finally {
      setRemoving(false);
      setUserToRemove(null);
    }
  }

  const total = users.length;
  const subtitle =
    state.status !== "ready"
      ? "Gerencie as pessoas cadastradas"
      : total === 1
        ? "1 pessoa cadastrada"
        : `${total} pessoas cadastradas`;

  return (
    <section aria-labelledby="users-heading">
      <div className="hero">
        <div>
          <p className="eyebrow">Diretório</p>
          <h1 id="users-heading">
            Gerencie seus <span className="hero-highlight">usuários</span>
          </h1>
          <p className="hero-sub">{subtitle}</p>
        </div>
        <Link href="/users/new" className="btn btn-primary">
          <PlusIcon />
          Novo usuário
        </Link>
      </div>

      <div role="status" aria-live="polite" className={message ? "alert alert-success" : "sr-only"}>
        {message}
      </div>
      {actionError && (
        <p role="alert" className="alert alert-error">
          {actionError}
        </p>
      )}

      {state.status === "loading" && (
        <div aria-busy="true" className="skeleton-list">
          <p className="sr-only">Carregando usuários...</p>
          {[0, 1, 2].map((item) => (
            <div key={item} className="skeleton-row" aria-hidden="true" />
          ))}
        </div>
      )}

      {state.status === "error" && (
        <div role="alert" className="alert alert-error">
          <p>{state.message}</p>
          <button type="button" className="btn btn-secondary" onClick={reload}>
            Tentar novamente
          </button>
        </div>
      )}

      {state.status === "ready" && total === 0 && (
        <div className="empty">
          <UsersIllustration />
          <p className="empty-title">Nenhum usuário cadastrado ainda</p>
          <p>Comece adicionando a primeira pessoa.</p>
          <Link href="/users/new" className="btn btn-primary">
            <PlusIcon />
            Cadastrar o primeiro usuário
          </Link>
        </div>
      )}

      {state.status === "ready" && total > 0 && (
        <>
          <UserSearch value={query} onChange={setQuery} />

          {visibleUsers.length === 0 ? (
            <div className="empty">
              <p className="empty-title">Nenhum resultado</p>
              <p>Não encontramos ninguém para &ldquo;{query.trim()}&rdquo;.</p>
              <button type="button" className="btn btn-secondary" onClick={() => setQuery("")}>
                Limpar busca
              </button>
            </div>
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
          busy={removing}
          onConfirm={() => void confirmRemoval()}
          onCancel={() => setUserToRemove(null)}
        />
      )}
    </section>
  );
}
