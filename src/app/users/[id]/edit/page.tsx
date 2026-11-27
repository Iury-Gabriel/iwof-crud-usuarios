import { EditUserPage } from "@/modules/users/ui/components/EditUserPage";

export const metadata = { title: "Editar usuário | Cadastro de usuários" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditUserPage id={id} />;
}
