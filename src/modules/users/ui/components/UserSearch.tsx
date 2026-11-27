import { useId } from "react";
import { SearchIcon } from "@/shared/ui/Icons";

interface UserSearchProps {
  value: string;
  onChange: (value: string) => void;
}

export function UserSearch({ value, onChange }: UserSearchProps) {
  const id = useId();

  return (
    <div className="search">
      <label htmlFor={id} className="sr-only">
        Buscar por nome ou e-mail
      </label>
      <SearchIcon className="search-icon" />
      <input
        id={id}
        type="search"
        placeholder="Buscar por nome ou e-mail"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete="off"
      />
    </div>
  );
}
