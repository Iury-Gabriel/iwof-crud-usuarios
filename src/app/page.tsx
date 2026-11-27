import { Suspense } from "react";
import { UsersPage } from "@/modules/users/ui/components/UsersPage";

export default function HomePage() {
  // useSearchParams (usado para a mensagem de sucesso) exige Suspense no build do Next.js.
  return (
    <Suspense fallback={<p>Carregando...</p>}>
      <UsersPage />
    </Suspense>
  );
}
