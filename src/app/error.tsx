"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="alert alert-error">
      <p>Ocorreu um erro inesperado.</p>
      <button type="button" className="btn btn-secondary" onClick={reset}>
        Tentar novamente
      </button>
    </div>
  );
}
