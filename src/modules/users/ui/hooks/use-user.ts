"use client";

import { useCallback, useEffect, useState } from "react";
import type { UserDTO } from "../../application/user-dto";
import { ApiError, isAbortError } from "../api/api-error";
import { usersApi } from "../api/users-api";

export type UserState =
  | { status: "loading" }
  | { status: "not-found" }
  | { status: "error"; message: string }
  | { status: "ready"; user: UserDTO };

/** Carrega um usuário pelo id, distinguindo "não existe" de "falhou ao carregar". */
export function useUser(id: string) {
  const [state, setState] = useState<UserState>({ status: "loading" });

  const load = useCallback(
    async (signal?: AbortSignal) => {
      setState({ status: "loading" });
      try {
        setState({ status: "ready", user: await usersApi.get(id, { signal }) });
      } catch (error) {
        if (isAbortError(error)) return;
        if (error instanceof ApiError && error.isNotFound) {
          setState({ status: "not-found" });
          return;
        }
        setState({
          status: "error",
          message: error instanceof Error ? error.message : "Não foi possível carregar o usuário.",
        });
      }
    },
    [id],
  );

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  return { state, reload: () => load() };
}
