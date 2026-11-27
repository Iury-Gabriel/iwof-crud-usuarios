import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps } from "react";
import { cn } from "./cn";

type Variant = "primary" | "secondary" | "danger" | "dangerOutline";
type Size = "md" | "sm";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full border-2 font-bold uppercase " +
  "tracking-[0.1em] no-underline transition active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer";

const variants: Record<Variant, string> = {
  // Cada variante define a própria borda (a base não define cor, para uma não brigar com a outra).
  primary: "border-transparent bg-lime text-ink hover:bg-lime-hover",
  secondary: "border-line bg-transparent text-fg hover:border-magenta hover:text-eyebrow",
  danger: "border-transparent bg-danger text-on-danger",
  dangerOutline: "border-danger/40 bg-transparent text-danger hover:border-danger hover:bg-danger-bg",
};

const sizes: Record<Size, string> = {
  md: "min-h-12 px-6 text-[0.8125rem]",
  sm: "min-h-10 px-4 text-xs",
};

interface StyleProps {
  variant?: Variant;
  size?: Size;
}

/** Classes de botão, para aplicar também em links (ex.: um `<Link>` com cara de botão). */
export function buttonClasses({ variant = "primary", size = "md" }: StyleProps = {}, className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: StyleProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={buttonClasses({ variant, size }, className)} {...props} />;
}

export function ButtonLink({ variant, size, className, ...props }: StyleProps & ComponentProps<typeof Link>) {
  return <Link className={buttonClasses({ variant, size }, className)} {...props} />;
}
