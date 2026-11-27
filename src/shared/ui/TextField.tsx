import { useId, type InputHTMLAttributes, type Ref } from "react";
import { cn } from "./cn";

interface TextFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "id" | "aria-invalid" | "aria-describedby"
> {
  label: string;
  /** Mensagem de erro. Quando existe, o campo é marcado como inválido para leitores de tela. */
  error?: string;
  /** Dica fixa abaixo do campo (ex.: formato esperado). */
  hint?: string;
  /** Texto de contagem de caracteres, ex.: "12/100". */
  counter?: string;
  inputRef?: Ref<HTMLInputElement>;
}

/** Campo de texto com label, dica, contador e erro, tudo ligado por ARIA. */
export function TextField({
  label,
  error,
  hint,
  counter,
  inputRef,
  className,
  ...inputProps
}: TextFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ") || undefined;

  return (
    <div className="grid gap-1.5">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-sm font-semibold">
          {label}
        </label>
        {counter && (
          <span aria-hidden="true" className="text-muted text-xs tabular-nums">
            {counter}
          </span>
        )}
      </div>
      <input
        {...inputProps}
        ref={inputRef}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          "bg-bg text-fg border-line placeholder:text-muted/70 min-h-[52px] rounded-2xl border-2 px-4 transition",
          "focus:border-magenta focus:ring-magenta/20 focus:ring-4 focus:outline-none",
          "aria-[invalid=true]:border-danger",
          className,
        )}
      />
      {hint && (
        <p id={hintId} className="text-muted text-[0.8rem]">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-danger text-sm font-medium">
          {error}
        </p>
      )}
    </div>
  );
}
