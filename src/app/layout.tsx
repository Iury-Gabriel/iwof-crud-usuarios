import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { Providers } from "./providers";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-poppins",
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
    <html lang="pt-BR" className={poppins.variable}>
      <body>
        <a
          href="#conteudo"
          className="bg-lime text-ink absolute top-[-4rem] left-4 z-50 rounded-full px-4 py-2 font-bold focus:top-4"
        >
          Pular para o conteúdo
        </a>
        <header className="bg-header text-white">
          <div className="mx-auto max-w-[940px] px-4">
            <Link
              href="/"
              className="inline-flex items-center gap-3 py-4 font-semibold tracking-wide text-white no-underline"
            >
              <span
                aria-hidden="true"
                className="relative size-[22px] rounded-full border-[5px] border-white"
              >
                <span className="bg-magenta absolute inset-0.5 rounded-full" />
              </span>
              Cadastro de usuários
            </Link>
          </div>
        </header>
        <main id="conteudo" className="mx-auto max-w-[940px] px-4 pt-7 pb-16">
          <Providers>{children}</Providers>
        </main>
      </body>
    </html>
  );
}
