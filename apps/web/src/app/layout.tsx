import type { Metadata } from "next";
import Link from "next/link";
import { Big_Shoulders, Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

const display = Big_Shoulders({ variable: "--font-display", subsets: ["latin"], weight: ["700", "800", "900"] });
const ui = Schibsted_Grotesk({ variable: "--font-ui", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "HostMyMatch", template: "%s | HostMyMatch" },
  description: "Run tournaments, leagues and fests: every format, live results, real brackets.",
};

const nav = [
  { href: "/tournaments", label: "Tournaments" },
  { href: "/tournaments/new", label: "Create tournament" },
  { href: "/account", label: "Account and organizations" },
];
const showcase = [
  { href: "/c/world-cup-2022", label: "World Cup 2022 bracket" },
  { href: "/c/world-cup-2022/group-c", label: "World Cup Group C" },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${ui.variable} h-full antialiased`}>
      <body className="min-h-full lg:flex">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-signal focus:px-4 focus:py-2 focus:text-[#14162b]">
          Skip to content
        </a>
        <aside className="border-b border-line bg-[#0b0d10] lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between gap-4 px-4 py-3 lg:block lg:px-5 lg:py-5">
            <Link href="/" className="flex items-center gap-2.5">
              <span aria-hidden className="chip display grid h-8 w-10 place-items-center bg-signal text-xl font-black text-[#14162b]">H</span>
              <span className="display text-2xl font-extrabold">HostMyMatch</span>
            </Link>
          </div>
          <nav aria-label="Main" className="flex gap-1 overflow-x-auto px-3 pb-3 text-sm lg:flex-col lg:px-3 lg:pb-0">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className="whitespace-nowrap rounded-md px-3 py-2.5 font-medium text-ink-2 hover:bg-surface-2 hover:text-ink">
                {n.label}
              </Link>
            ))}
            <p className="hidden px-3 pb-1 pt-5 text-xs font-semibold text-ink-3 lg:block">Real results</p>
            {showcase.map((n) => (
              <Link key={n.href} href={n.href} className="whitespace-nowrap rounded-md px-3 py-2.5 text-ink-3 hover:bg-surface-2 hover:text-ink">
                {n.label}
              </Link>
            ))}
          </nav>
          <p className="mt-auto hidden px-5 py-5 text-xs text-ink-3 lg:block">Prototype. Tournaments are saved in this browser until accounts arrive.</p>
        </aside>
        <main id="main" className="min-w-0 flex-1">{children}</main>
      </body>
    </html>
  );
}
