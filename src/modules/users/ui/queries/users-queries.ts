"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { UserDTO } from "../../application/user-dto";
import type { UserInput } from "../../domain/user";
import { usersApi } from "../api/users-api";

/** Chaves do cache. Invalidar `all` também invalida cada `detail`, porque a chave dele começa igual. */
export const usersKeys = {
  all: ["users"] as const,
  detail: (id: string) => ["users", id] as const,
};

export function useUsersQuery() {
  return useQuery({
    queryKey: usersKeys.all,
    queryFn: ({ signal }) => usersApi.list({ signal }),
  });
}

export function useUserQuery(id: string) {
  return useQuery({
    queryKey: usersKeys.detail(id),
    queryFn: ({ signal }) => usersApi.get(id, { signal }),
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UserInput) => usersApi.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: usersKeys.all }),
  });
}

export function useUpdateUser(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UserInput) => usersApi.update(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: usersKeys.all }),
  });
}

/**
 * Remoção otimista: a pessoa some da lista na hora, sem esperar o servidor.
 * Se o servidor recusar, a lista volta ao que era (rollback) e o chamador mostra o erro.
 */
export function useDeleteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => usersApi.remove(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: usersKeys.all });
      const previous = queryClient.getQueryData<UserDTO[]>(usersKeys.all);
      queryClient.setQueryData<UserDTO[]>(usersKeys.all, (current) =>
        current?.filter((user) => user.id !== id),
      );
      return { previous };
    },
    onError: (_error, _id, context) => {
      if (context?.previous) queryClient.setQueryData(usersKeys.all, context.previous);
    },
    // Dê certo ou errado, busca a lista de novo para ficar igual ao servidor.
    onSettled: () => queryClient.invalidateQueries({ queryKey: usersKeys.all }),
  });
}
