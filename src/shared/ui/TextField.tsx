import { useId, type InputHTMLAttributes, type Ref } from "react";

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "aria-invalid" | "aria-describedby"> {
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
export function TextField({ label, error, hint, counter, inputRef, ...inputProps }: TextFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ") || undefined;

  return (
    <div className="field">
      <div className="field-top">
        <label htmlFor={id}>{label}</label>
        {counter && (
          <span className="field-counter" aria-hidden="true">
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
      />
      {hint && (
        <p id={hintId} className="field-hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}
