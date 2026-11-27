"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { usersApi } from "../api/users-api";
import { useUser } from "../hooks/use-user";
import { UserForm } from "./UserForm";

export function EditUserPage({ id }: { id: string }) {
  const router = useRouter();
  const { state, reload } = useUser(id);

  return (
    <section aria-labelledby="edit-user-heading">
      <p className="eyebrow">Edição</p>
      <h1 id="edit-user-heading">
        Editar <span className="title-highlight">usuário</span>
      </h1>

      {state.status === "loading" && (
        <div aria-busy="true" className="skeleton-list">
          <p className="sr-only">Carregando usuário...</p>
          <div className="skeleton-row" aria-hidden="true" />
          <div className="skeleton-row" aria-hidden="true" />
        </div>
      )}

      {state.status === "not-found" && (
        <div className="empty">
          <p className="empty-title">Usuário não encontrado</p>
          <p>Ele pode ter sido removido.</p>
          <Link href="/" className="btn btn-primary">
            Voltar para a lista
          </Link>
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

      {state.status === "ready" && (
        <UserForm
          initialValues={{ name: state.user.name, email: state.user.email }}
          submitLabel="Salvar alterações"
          onSubmit={async (values) => {
            await usersApi.update(state.user.id, values);
            router.push("/?feedback=updated");
          }}
        />
      )}
    </section>
  );
}
