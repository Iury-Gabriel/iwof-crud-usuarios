import { cn } from "./cn";

/** Iniciais do nome: primeira letra do primeiro e do último nome. */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0]![0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]![0] ?? "") : "";
  return (first + last).toUpperCase();
}

/** Tons da paleta da marca. O magenta é o mais escuro para manter o contraste com o texto branco. */
const TONES = [
  "bg-magenta-strong text-white",
  "bg-lime text-ink",
  "bg-ink text-white ring-2 ring-white/20 ring-inset",
  "bg-yellow text-ink",
] as const;

/** Cor estável por nome: o mesmo nome sempre cai no mesmo tom da paleta. */
export function toneFromName(name: string): number {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) % 997;
  return hash % TONES.length;
}

interface AvatarProps {
  name: string;
  size?: "md" | "lg";
  className?: string;
}

/** Decorativo: o nome já aparece em texto ao lado, então fica oculto para leitores de tela. */
export function Avatar({ name, size = "md", className }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      data-testid="avatar"
      className={cn(
        "inline-grid flex-none place-items-center rounded-full font-bold",
        size === "md" ? "size-[42px] text-[0.85rem]" : "size-[88px] text-[1.85rem]",
        TONES[toneFromName(name)],
        className,
      )}
    >
      {getInitials(name)}
    </span>
  );
}
