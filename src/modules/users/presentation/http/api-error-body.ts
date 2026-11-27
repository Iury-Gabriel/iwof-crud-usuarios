import type { FieldErrors } from "../../domain/errors";

/** Formato único de erro da API. As telas dependem dele para mostrar a mensagem certa. */
export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    fieldErrors?: FieldErrors;
  };
}
