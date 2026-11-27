"use client";

import { Alert } from "@/shared/ui/Alert";
import { Button } from "@/shared/ui/Button";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <Alert>
      <p>Ocorreu um erro inesperado.</p>
      <Button variant="secondary" onClick={reset}>
        Tentar novamente
      </Button>
    </Alert>
  );
}
