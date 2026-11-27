import { Avatar } from "@/shared/ui/Avatar";
import type { UserInput } from "../../domain/user";

/** Prévia decorativa: mostra como a pessoa vai aparecer na lista, enquanto os campos são preenchidos. */
export function UserPreview({ name, email }: UserInput) {
  const previewName = name.trim();

  return (
    <aside
      aria-hidden="true"
      data-testid="user-preview"
      className="bg-surface border-line rounded-card grid justify-items-center gap-2 border-2 border-dashed px-4 py-7 text-center max-md:order-first max-md:grid-cols-[auto_1fr] max-md:justify-items-start max-md:gap-x-4 max-md:gap-y-0 max-md:p-4 max-md:text-left"
    >
      <p className="text-eyebrow text-xs font-bold tracking-[0.16em] uppercase max-md:col-span-full max-md:mb-2">
        Prévia
      </p>
      <Avatar
        name={previewName || "?"}
        size="lg"
        className="max-md:row-span-2 max-md:size-14 max-md:text-lg"
      />
      <p className="max-w-full text-lg font-bold break-words">{previewName || "Nome do usuário"}</p>
      <p className="text-muted max-w-full text-sm break-words">{email.trim() || "email@exemplo.com"}</p>
    </aside>
  );
}
