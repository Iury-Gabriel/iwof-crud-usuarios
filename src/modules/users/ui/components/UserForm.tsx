"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Alert } from "@/shared/ui/Alert";
import { Button, ButtonLink } from "@/shared/ui/Button";
import { TextField } from "@/shared/ui/TextField";
import { EMAIL_MAX_LENGTH } from "../../domain/email";
import { userInputSchema, type UserInput } from "../../domain/user";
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

export function UserForm({ initialValues, submitLabel, onSubmit }: UserFormProps) {
  const [formError, setFormError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setError,
    formState: { isSubmitting },
  } = useForm<UserInput>({
    // As regras vêm do schema do domínio (as mesmas da API). O erro só aparece depois que a pessoa
    // sai do campo (onTouched) e some assim que ela corrige.
    resolver: zodResolver(userInputSchema),
    mode: "onTouched",
    defaultValues: initialValues ?? { name: "", email: "" },
  });

  // Alimenta a prévia ao vivo e o contador de caracteres.
  const { name = "", email = "" } = useWatch({ control });

  const submit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await onSubmit(values);
    } catch (error) {
      // O servidor pode recusar por um motivo que o formulário não enxerga (ex.: e-mail já cadastrado).
      if (error instanceof ApiError && error.fieldErrors) {
        for (const field of ["name", "email"] as const) {
          const message = error.fieldErrors[field];
          if (message) setError(field, { type: "server", message }, { shouldFocus: true });
        }
      }
      setFormError(error instanceof Error ? error.message : "Não foi possível salvar. Tente novamente.");
    }
  });

  return (
    <div className="mt-6 grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_270px]">
      <form
        onSubmit={submit}
        noValidate
        aria-busy={isSubmitting}
        className="bg-surface border-line rounded-card shadow-card grid gap-6 border p-8 max-md:p-6"
      >
        {formError && <Alert className="mb-0">{formError}</Alert>}

        <Controller
          control={control}
          name="name"
          render={({ field, fieldState }) => (
            <TextField
              label="Nome"
              name={field.name}
              type="text"
              autoComplete="name"
              maxLength={NAME_MAX_LENGTH}
              hint="Apenas letras, espaços, hífen e apóstrofo."
              counter={`${name.length}/${NAME_MAX_LENGTH}`}
              value={field.value}
              onChange={(event) => field.onChange(maskName(event.target.value))}
              onBlur={field.onBlur}
              inputRef={field.ref}
              error={fieldState.error?.message}
              required
            />
          )}
        />

        <Controller
          control={control}
          name="email"
          render={({ field, fieldState }) => (
            <TextField
              label="E-mail"
              name={field.name}
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={EMAIL_MAX_LENGTH}
              placeholder="nome@exemplo.com"
              value={field.value}
              onChange={(event) => field.onChange(maskEmail(event.target.value))}
              onBlur={field.onBlur}
              inputRef={field.ref}
              error={fieldState.error?.message}
              required
            />
          )}
        />

        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Salvando..." : submitLabel}
          </Button>
          <ButtonLink href="/" variant="secondary">
            Cancelar
          </ButtonLink>
        </div>
      </form>

      <UserPreview name={name} email={email} />
    </div>
  );
}
