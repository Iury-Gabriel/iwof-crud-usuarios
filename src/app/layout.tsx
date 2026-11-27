import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const font = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Cadastro de usuários",
  description: "Cadastro de usuários (CRUD) feito com Next.js, React, TypeScript, Prisma e PostgreSQL.",
};

export const viewport: Viewport = {
  themeColor: "#303129",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={font.variable}>
      <body>
        <a href="#conteudo" className="skip-link">
          Pular para o conteúdo
        </a>
        <header className="site-header">
          <div className="site-header-inner">
            <Link href="/" className="brand">
              <span className="brand-mark" aria-hidden="true" />
              Cadastro de usuários
            </Link>
          </div>
        </header>
        <main id="conteudo" className="container">
          {children}
        </main>
      </body>
    </html>
  );
}
