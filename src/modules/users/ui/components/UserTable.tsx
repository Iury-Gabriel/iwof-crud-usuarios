import type { CSSProperties } from "react";
import { Avatar } from "@/shared/ui/Avatar";
import { Button, ButtonLink } from "@/shared/ui/Button";
import { PencilIcon, TrashIcon } from "@/shared/ui/Icons";
import type { UserDTO } from "../../application/user-dto";

interface UserTableProps {
  users: UserDTO[];
  onRemove: (user: UserDTO) => void;
}

const headerCell =
  "text-muted bg-surface-2 border-line border-b px-5 py-3.5 text-left text-[0.7rem] font-bold tracking-[0.12em] uppercase";

/** Tabela de usuários. No celular, cada linha vira um cartão (nome, e-mail e ações empilhados). */
export function UserTable({ users, onRemove }: UserTableProps) {
  return (
    <div className="bg-surface border-line rounded-card shadow-card overflow-x-auto overflow-y-hidden border">
      <table className="w-full border-collapse">
        <caption className="sr-only">Lista de usuários cadastrados</caption>
        <thead className="max-sm:sr-only">
          <tr>
            <th scope="col" className={headerCell}>
              Nome
            </th>
            <th scope="col" className={headerCell}>
              E-mail
            </th>
            <th scope="col" className={headerCell}>
              <span className="sr-only">Ações</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {users.map((user, index) => (
            <tr
              key={user.id}
              style={{ "--i": index } as CSSProperties}
              className="border-line animate-rise hover:bg-surface-2 border-b transition-colors [animation-delay:calc(var(--i)*45ms)] last:border-b-0 max-sm:grid max-sm:gap-1 max-sm:p-4"
            >
              <td className="px-5 py-3.5 max-sm:block max-sm:p-0">
                <div className="flex items-center gap-3">
                  <Avatar name={user.name} />
                  <span className="font-semibold">{user.name}</span>
                </div>
              </td>
              <td className="text-muted px-5 py-3.5 max-sm:block max-sm:p-0 max-sm:pl-[calc(42px+0.75rem)] max-sm:break-words">
                {user.email}
              </td>
              <td className="px-5 py-3.5 max-sm:block max-sm:p-0">
                <div className="flex justify-end gap-2 whitespace-nowrap max-sm:mt-2.5 max-sm:*:flex-1">
                  <ButtonLink
                    href={`/users/${user.id}/edit`}
                    variant="secondary"
                    size="sm"
                    aria-label={`Editar ${user.name}`}
                  >
                    <PencilIcon />
                    Editar
                  </ButtonLink>
                  <Button
                    variant="dangerOutline"
                    size="sm"
                    aria-label={`Remover ${user.name}`}
                    onClick={() => onRemove(user)}
                  >
                    <TrashIcon />
                    Remover
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
