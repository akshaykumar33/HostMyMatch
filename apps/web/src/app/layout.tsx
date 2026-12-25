import type { Metadata } from "next";
import Link from "next/link";
import { Big_Shoulders, Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

const display = Big_Shoulders({ variable: "--font-display", subsets: ["latin"], weight: ["700", "800", "900"] });
const ui = Schibsted_Grotesk({ variable: "--font-ui", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "HostMyMatch", template: "%s | HostMyMatch" },
  description: "Run tournaments, leagues and fests: brackets, results and live standings.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${ui.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-signal focus:px-4 focus:py-2 focus:text-[#14162b]">
          Skip to content
        </a>
        <header className="bg-[#14162b] text-white dark:bg-[#0a0c1c]">
          <div className="mx-auto flex min-h-14 max-w-6xl flex-wrap items-center gap-x-8 gap-y-1 px-4 py-2 sm:px-6">
            <Link href="/" className="flex items-center gap-2.5 no-underline">
              <span aria-hidden className="chip display grid h-7 w-9 place-items-center bg-signal text-lg font-black text-[#14162b]">H</span>
              <span className="display text-2xl font-extrabold">HostMyMatch</span>
            </Link>
            <nav aria-label="Main" className="-mx-3 flex items-center gap-1 text-sm font-medium sm:mx-0">
              <Link href="/c/world-cup-2022" className="px-3 py-2 text-white/80 hover:text-white">World Cup 2022</Link>
              <Link href="/new" className="px-3 py-2 text-white/80 hover:text-white">Run your own</Link>
            </nav>
          </div>
        </header>
        <main id="main" className="min-w-0 flex-1">{children}</main>
        <footer className="border-t border-line">
          <p className="mx-auto max-w-6xl px-4 py-6 text-sm text-ink-3 sm:px-6">
            Prototype. Every real result here links to its source.
          </p>
        </footer>
      </body>
    </html>
  );
}
