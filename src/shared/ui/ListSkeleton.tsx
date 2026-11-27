interface ListSkeletonProps {
  /** Texto lido por leitores de tela enquanto o conteúdo carrega. */
  label: string;
  rows?: number;
}

/** Esqueleto de carregamento: linhas cinzas animadas no lugar do conteúdo. */
export function ListSkeleton({ label, rows = 3 }: ListSkeletonProps) {
  return (
    <div aria-busy="true" className="mt-6 grid gap-2">
      <p className="sr-only">{label}</p>
      {Array.from({ length: rows }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="animate-shimmer h-[66px] rounded-2xl bg-[linear-gradient(90deg,var(--surface-2),var(--surface),var(--surface-2))] bg-[length:200%_100%]"
        />
      ))}
    </div>
  );
}
