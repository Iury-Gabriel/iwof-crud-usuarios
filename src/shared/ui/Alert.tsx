import type { ReactNode } from "react";
import { cn } from "./cn";

interface AlertProps {
  children: ReactNode;
  className?: string;
}

/** Aviso de erro. Usa `role="alert"` para os leitores de tela anunciarem na hora. */
export function Alert({ children, className }: AlertProps) {
  return (
    <div
      role="alert"
      className={cn(
        "bg-danger-bg text-danger border-danger/50 animate-pop mb-4 rounded-2xl border px-5 py-3.5 [&_p]:mb-3 [&_p:last-child]:mb-0",
        className,
      )}
    >
      {children}
    </div>
  );
}
