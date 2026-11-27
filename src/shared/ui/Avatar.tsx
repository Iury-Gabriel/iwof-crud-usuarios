/** Iniciais do nome: primeira letra do primeiro e do último nome. */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0]![0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]![0] ?? "") : "";
  return (first + last).toUpperCase();
}

const TONE_COUNT = 4;

/** Cor estável por nome: o mesmo nome sempre cai no mesmo tom da paleta. */
export function toneFromName(name: string): number {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) % 997;
  return hash % TONE_COUNT;
}

interface AvatarProps {
  name: string;
  size?: "md" | "lg";
}

/** Decorativo: o nome já aparece em texto ao lado, então fica oculto para leitores de tela. */
export function Avatar({ name, size = "md" }: AvatarProps) {
  return (
    <span aria-hidden="true" className={`avatar avatar-${size} avatar-tone-${toneFromName(name)}`}>
      {getInitials(name)}
    </span>
  );
}
