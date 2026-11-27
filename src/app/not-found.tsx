import { ButtonLink } from "@/shared/ui/Button";
import { EmptyState } from "@/shared/ui/EmptyState";

export default function NotFound() {
  return (
    <section>
      <h1 className="sr-only">Página não encontrada</h1>
      <EmptyState title="Página não encontrada" description="O endereço que você abriu não existe.">
        <ButtonLink href="/">Voltar para a lista</ButtonLink>
      </EmptyState>
    </section>
  );
}
