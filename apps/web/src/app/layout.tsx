import type { Metadata } from "next";
import Link from "next/link";
import { Archivo, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });

export const metadata: Metadata = {
  title: { default: "HostMyMatch", template: "%s · HostMyMatch" },
  description: "Run tournaments, leagues and fests: brackets, results and live standings.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${archivo.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-surface focus:px-4 focus:py-2">
          Skip to content
        </a>
        <header className="border-b border-line bg-surface">
          <div className="mx-auto flex min-h-14 max-w-6xl flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2 sm:px-6">
            <Link href="/" className="flex items-center gap-2 text-ink no-underline">
              <span aria-hidden className="display grid size-7 place-items-center rounded-md bg-ink text-[13px] font-extrabold text-paper">H</span>
              <span className="display text-lg font-extrabold uppercase tracking-tight sm:text-xl">HostMyMatch</span>
            </Link>
            <nav aria-label="Main" className="-mx-3 flex items-center gap-1 text-sm sm:mx-0">
              <Link href="/" className="rounded-md px-3 py-2 text-ink-2 hover:bg-surface-2 hover:text-ink">Competitions</Link>
              <Link href="/new" className="rounded-md px-3 py-2 text-ink-2 hover:bg-surface-2 hover:text-ink">Run your own</Link>
            </nav>
          </div>
        </header>
        <main id="main" className="min-w-0 flex-1">{children}</main>
        <footer className="border-t border-line">
          <p className="mx-auto max-w-6xl px-4 py-6 text-xs text-ink-3 sm:px-6">
            Prototype. Real results are shown with their source; nothing here is invented.
          </p>
        </footer>
      </body>
    </html>
  );
}
