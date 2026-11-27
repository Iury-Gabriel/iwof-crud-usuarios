"use client";

import { useRouter } from "next/navigation";
import { usersApi } from "../api/users-api";
import { UserForm } from "./UserForm";

export function NewUserPage() {
  const router = useRouter();

  return (
    <section aria-labelledby="new-user-heading">
      <p className="eyebrow">Cadastro</p>
      <h1 id="new-user-heading">
        Novo <span className="title-highlight">usuário</span>
      </h1>
      <UserForm
        submitLabel="Cadastrar"
        onSubmit={async (values) => {
          await usersApi.create(values);
          router.push("/?feedback=created");
        }}
      />
    </section>
  );
}
