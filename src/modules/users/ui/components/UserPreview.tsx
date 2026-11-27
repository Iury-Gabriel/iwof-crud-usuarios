import { Avatar } from "@/shared/ui/Avatar";
import type { UserInput } from "../../domain/user";

/** Prévia decorativa: mostra como a pessoa vai aparecer na lista, enquanto os campos são preenchidos. */
export function UserPreview({ name, email }: UserInput) {
  const previewName = name.trim();

  return (
    <aside className="preview" aria-hidden="true">
      <p className="eyebrow">Prévia</p>
      <Avatar name={previewName || "?"} size="lg" />
      <p className="preview-name">{previewName || "Nome do usuário"}</p>
      <p className="preview-email">{email.trim() || "email@exemplo.com"}</p>
    </aside>
  );
}
