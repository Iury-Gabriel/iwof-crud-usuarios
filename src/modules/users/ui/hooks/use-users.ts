"use client";

import { useCallback, useEffect, useState } from "react";
import type { UserDTO } from "../../application/user-dto";
import { isAbortError } from "../api/api-error";
import { usersApi } from "../api/users-api";

export type UsersState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; users: UserDTO[] };

/** Carrega a lista de usuários e expõe o estado (carregando, erro ou pronto). */
export function useUsers() {
  const [state, setState] = useState<UsersState>({ status: "loading" });

  const load = useCallback(async (signal?: AbortSignal) => {
    setState({ status: "loading" });
    try {
      const users = await usersApi.list({ signal });
      setState({ status: "ready", users });
    } catch (error) {
      if (isAbortError(error)) return;
      setState({
        status: "error",
        message: error instanceof Error ? error.message : "Não foi possível carregar os usuários.",
      });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  /** Tira um usuário da lista na tela, sem precisar buscar tudo de novo. */
  const removeFromList = useCallback((id: string) => {
    setState((current) =>
      current.status === "ready" ? { status: "ready", users: current.users.filter((user) => user.id !== id) } : current,
    );
  }, []);

  return { state, reload: () => load(), removeFromList };
}
