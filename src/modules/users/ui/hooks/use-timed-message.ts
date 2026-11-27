"use client";

import { useCallback, useEffect, useState } from "react";

/** Mensagem de feedback que some sozinha depois de alguns segundos. */
export function useTimedMessage(initial: string | null = null, durationMs = 6000) {
  const [message, setMessage] = useState<string | null>(initial);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), durationMs);
    return () => clearTimeout(timer);
  }, [message, durationMs]);

  const show = useCallback((text: string) => setMessage(text), []);
  return { message, show };
}
