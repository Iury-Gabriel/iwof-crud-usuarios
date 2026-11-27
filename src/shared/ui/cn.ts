/** Junta nomes de classe ignorando valores vazios: cn("a", false && "b", "c") vira "a c". */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
