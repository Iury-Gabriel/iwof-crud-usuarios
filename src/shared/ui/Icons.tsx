type IconProps = { className?: string };

const base = {
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
};

export const PlusIcon = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const PencilIcon = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </svg>
);

export const TrashIcon = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M3 6h18" />
    <path d="M8 6V4h8v2" />
    <path d="m19 6-1 14H6L5 6" />
  </svg>
);

export const SearchIcon = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

export const UsersIllustration = () => (
  <svg width="120" height="96" viewBox="0 0 120 96" fill="none" aria-hidden="true" focusable="false">
    <circle cx="60" cy="48" r="44" fill="var(--accent-soft)" />
    <circle cx="60" cy="38" r="13" fill="var(--accent)" opacity="0.9" />
    <path d="M34 78c2-14 12-22 26-22s24 8 26 22" fill="var(--accent)" opacity="0.9" />
    <circle cx="25" cy="44" r="8" fill="var(--accent-2)" opacity="0.7" />
    <circle cx="95" cy="44" r="8" fill="var(--accent-2)" opacity="0.7" />
  </svg>
);
