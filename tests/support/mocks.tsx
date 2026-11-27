import type { ReactNode } from "react";

/** `next/link` simplificado para testes de componente (sem o roteador do Next). */
export const LinkMock = ({ href, children, ...props }: { href: string; children: ReactNode }) => (
  <a href={href} {...props}>
    {children}
  </a>
);

export const sampleUsers = [
  { id: "11111111-1111-4111-8111-111111111111", name: "Ana Souza", email: "ana@exemplo.com" },
  { id: "22222222-2222-4222-8222-222222222222", name: "Bruno Lima", email: "bruno@exemplo.com" },
];
