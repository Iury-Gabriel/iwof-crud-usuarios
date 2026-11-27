import { useId } from "react";
import { SearchIcon } from "@/shared/ui/Icons";

interface UserSearchProps {
  value: string;
  onChange: (value: string) => void;
}

export function UserSearch({ value, onChange }: UserSearchProps) {
  const id = useId();

  return (
    <div className="relative mb-4">
      <label htmlFor={id} className="sr-only">
        Buscar por nome ou e-mail
      </label>
      <SearchIcon className="text-muted pointer-events-none absolute top-1/2 left-[1.1rem] -translate-y-1/2" />
      <input
        id={id}
        type="search"
        placeholder="Buscar por nome ou e-mail"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete="off"
        className="bg-surface text-fg border-line placeholder:text-muted focus:border-magenta min-h-[52px] w-full rounded-full border-2 pr-5 pl-12 focus:outline-none"
      />
    </div>
  );
}
