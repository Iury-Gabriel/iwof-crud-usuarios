"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { TextField } from "@/shared/ui/TextField";
import { EMAIL_MAX_LENGTH } from "../../domain/email";
import type { FieldErrors } from "../../domain/errors";
import { validateUserInput, type UserInput } from "../../domain/user";
import { NAME_MAX_LENGTH } from "../../domain/user-name";
import { ApiError } from "../api/api-error";
import { maskEmail, maskName } from "../masks/input-masks";
import { UserPreview } from "./UserPreview";

interface UserFormProps {
  initialValues?: UserInput;
  submitLabel: string;
  /** Salva os dados. Deve lançar `ApiError` se o servidor recusar. */
  onSubmit: (values: UserInput) => Promise<void>;
}

type FieldName = keyof UserInput;

export function UserForm({ initialValues, submitLabel, onSubmit }: UserFormProps) {
  const [values, setValues] = useState<UserInput>(initialValues ?? { name: "", email: "" });
  const [touched, setTouched] = useState<Record<FieldName, boolean>>({ name: false, email: false });
  const [serverErrors, setServerErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  // Validação em tempo real; o erro só aparece depois que a pessoa sai do campo (ou tenta enviar).
  const clientErrors = validateUserInput(values);
  const errorFor = (field: FieldName) => serverErrors[field] ?? (touched[field] ? clientErrors[field] : undefined);

  function changeField(field: FieldName, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setServerErrors((current) => ({ ...current, [field]: undefined }));
  }

  function focusFirstInvalid(errors: FieldErrors) {
    if (errors.name) nameRef.current?.focus();
    else if (errors.email) emailRef.current?.focus();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setFormError(null);
    setTouched({ name: true, email: true });

    if (Object.keys(clientErrors).length > 0) {
      focusFirstInvalid(clientErrors);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(values);
    } catch (error) {
      const fieldErrors = error instanceof ApiError ? (error.fieldErrors ?? {}) : {};
      setServerErrors(fieldErrors);
      focusFirstInvalid(fieldErrors);
      setFormError(error instanceof Error ? error.message : "Não foi possível salvar. Tente novamente.");
      setSubmitting(false);
    }
  }

  return (
    <div className="form-layout">
      <form onSubmit={handleSubmit} noValidate className="form" aria-busy={submitting}>
        {formError && (
          <p role="alert" className="alert alert-error">
            {formError}
          </p>
        )}

        <TextField
          label="Nome"
          name="name"
          type="text"
          autoComplete="name"
          maxLength={NAME_MAX_LENGTH}
          hint="Apenas letras, espaços, hífen e apóstrofo."
          counter={`${values.name.length}/${NAME_MAX_LENGTH}`}
          value={values.name}
          onChange={(event) => changeField("name", maskName(event.target.value))}
          onBlur={() => setTouched((current) => ({ ...current, name: true }))}
          error={errorFor("name")}
          inputRef={nameRef}
          required
        />

        <TextField
          label="E-mail"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={EMAIL_MAX_LENGTH}
          placeholder="nome@exemplo.com"
          value={values.email}
          onChange={(event) => changeField("email", maskEmail(event.target.value))}
          onBlur={() => setTouched((current) => ({ ...current, email: true }))}
          error={errorFor("email")}
          inputRef={emailRef}
          required
        />

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "Salvando..." : submitLabel}
          </button>
          <Link href="/" className="btn btn-secondary">
            Cancelar
          </Link>
        </div>
      </form>

      <UserPreview name={values.name} email={values.email} />
    </div>
  );
}
