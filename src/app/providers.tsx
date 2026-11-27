"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { Toaster } from "sonner";
import { ApiError } from "@/modules/users/ui/api/api-error";

/** Não adianta tentar de novo um erro do cliente (4xx). Falhas de rede e 5xx tentam até 2 vezes. */
function shouldRetry(failureCount: number, error: Error): boolean {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;
  return failureCount < 2;
}

export function Providers({ children }: { children: ReactNode }) {
  // Um QueryClient por navegador, criado uma única vez.
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: shouldRetry, staleTime: 15_000, refetchOnWindowFocus: false },
          mutations: { retry: false },
        },
      }),
  );

  // Marca a página como "pronta" depois que o React assumiu o controle. Os testes e2e esperam por isso
  // antes de digitar, porque o que é digitado antes da hidratação pode ser sobrescrito.
  useEffect(() => {
    document.documentElement.dataset.hydrated = "true";
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster position="bottom-right" theme="system" closeButton richColors />
    </QueryClientProvider>
  );
}
