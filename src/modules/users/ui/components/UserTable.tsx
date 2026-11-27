import Link from "next/link";
import type { CSSProperties } from "react";
import { Avatar } from "@/shared/ui/Avatar";
import { PencilIcon, TrashIcon } from "@/shared/ui/Icons";
import type { UserDTO } from "../../application/user-dto";

interface UserTableProps {
  users: UserDTO[];
  onRemove: (user: UserDTO) => void;
}

export function UserTable({ users, onRemove }: UserTableProps) {
  return (
    <div className="table-wrapper">
      <table>
        <caption className="sr-only">Lista de usuários cadastrados</caption>
        <thead>
          <tr>
            <th scope="col">Nome</th>
            <th scope="col">E-mail</th>
            <th scope="col">
              <span className="sr-only">Ações</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {users.map((user, index) => (
            <tr key={user.id} className="row-enter" style={{ "--i": index } as CSSProperties}>
              <td>
                <div className="person">
                  <Avatar name={user.name} />
                  <span className="person-name">{user.name}</span>
                </div>
              </td>
              <td className="cell-email">{user.email}</td>
              <td className="row-actions">
                <Link href={`/users/${user.id}/edit`} className="btn btn-secondary btn-sm" aria-label={`Editar ${user.name}`}>
                  <PencilIcon />
                  Editar
                </Link>
                <button
                  type="button"
                  className="btn btn-danger-outline btn-sm"
                  aria-label={`Remover ${user.name}`}
                  onClick={() => onRemove(user)}
                >
                  <TrashIcon />
                  Remover
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
