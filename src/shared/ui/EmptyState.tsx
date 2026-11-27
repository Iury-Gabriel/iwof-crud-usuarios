import type { ReactNode } from "react";

interface EmptyStateProps {
  title: string;
  description?: string;
  illustration?: ReactNode;
  children?: ReactNode;
}

/** Estado vazio: lista sem itens, busca sem resultados, usuário não encontrado. */
export function EmptyState({ title, description, illustration, children }: EmptyStateProps) {
  return (
    <div className="bg-surface border-line text-muted rounded-card grid justify-items-center gap-2 border-2 border-dashed px-4 py-10 text-center">
      {illustration}
      <p className="text-fg text-lg font-bold">{title}</p>
      {description && <p>{description}</p>}
      {children && <div className="mt-3">{children}</div>}
    </div>
  );
}
