import Link from "next/link";

export default function NotFound() {
  return (
    <section className="empty">
      <h1>Página não encontrada</h1>
      <p>O endereço que você abriu não existe.</p>
      <Link href="/" className="btn btn-primary">
        Voltar para a lista
      </Link>
    </section>
  );
}
