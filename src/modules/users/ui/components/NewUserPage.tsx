"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useCreateUser } from "../queries/users-queries";
import { UserForm } from "./UserForm";

export function NewUserPage() {
  const router = useRouter();
  const createUser = useCreateUser();

  return (
    <section aria-labelledby="new-user-heading">
      <p className="text-eyebrow mb-1 text-xs font-bold tracking-[0.16em] uppercase">Cadastro</p>
      <h1 id="new-user-heading">
        Novo <span className="text-magenta font-extrabold">usuário</span>
      </h1>
      <UserForm
        submitLabel="Cadastrar"
        onSubmit={async (values) => {
          await createUser.mutateAsync(values);
          toast.success("Usuário cadastrado com sucesso.");
          router.push("/");
        }}
      />
    </section>
  );
}
