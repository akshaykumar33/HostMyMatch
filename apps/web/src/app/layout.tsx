import type { Metadata, Viewport } from "next";
import { ViewTransition } from "react";
import Link from "next/link";
import { Anybody, Baloo_2, Big_Shoulders, Bricolage_Grotesque, Familjen_Grotesk, Fredoka, Inter, Manrope, Saira } from "next/font/google";
import { BottomBar, TopBar } from "@/components/app-nav";
import { MotionProvider } from "@/components/motion-provider";
import { BOOT_SCRIPT, DEFAULT_THEME } from "@/lib/themes";
import "./globals.css";

// One interface font, plus one headline font per theme. Only the default theme's headline font is
// preloaded; the browser downloads the others the first time a page uses them.
const ui = Inter({ variable: "--font-ui", subsets: ["latin"] });
const violet = Manrope({ variable: "--font-violet", subsets: ["latin"] });
const court = Anybody({ variable: "--font-court", subsets: ["latin"], axes: ["wdth"], style: ["normal", "italic"], preload: false });
const mat = Familjen_Grotesk({ variable: "--font-mat", subsets: ["latin"], preload: false });
const stadium = Saira({ variable: "--font-stadium", subsets: ["latin"], axes: ["wdth"], style: ["normal", "italic"], preload: false });
const arena = Big_Shoulders({ variable: "--font-arena", subsets: ["latin"], preload: false });
const board = Bricolage_Grotesque({ variable: "--font-board", subsets: ["latin"], axes: ["wdth"], preload: false });
const cloud = Fredoka({ variable: "--font-cloud", subsets: ["latin"], preload: false });
const candy = Baloo_2({ variable: "--font-candy", subsets: ["latin"], preload: false });
const fonts = [ui, violet, court, mat, stadium, arena, board, cloud, candy].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  title: { default: "HostMyMatch", template: "%s | HostMyMatch" },
  description: "Run badminton, martial arts and team sport tournaments: draws, brackets, tables and scores for every sport and esport.",
  applicationName: "HostMyMatch",
  appleWebApp: { capable: true, title: "HostMyMatch", statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#14132b", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The boot script sets the saved mode and theme before React loads, hence suppressHydrationWarning.
    <html lang="en" data-mode="dark" data-theme={DEFAULT_THEME} suppressHydrationWarning className={`${fonts} antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body className="min-h-dvh">
        <MotionProvider>
          <a href="#main" className="btn btn-accent sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60]">
            Skip to content
          </a>
          <TopBar />
          {/* Only menu links ask for the page fade. React ignores taps while it prepares one, so updates inside a page must never start it. */}
          <ViewTransition default="none" update={{ page: "page", default: "none" }}>
            <main id="main" className="min-w-0">{children}</main>
          </ViewTransition>
          <footer className="border-t border-line pb-28 md:pb-0">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 py-8 text-sm text-ink-3 sm:px-6">
              <p className="text-base font-bold text-ink">Every match has a story.</p>
              <p>HostMyMatch is a prototype. Real results always show their source.</p>
              <Link href="/venues" className="inline-flex min-h-11 items-center font-semibold text-ink-2 hover:text-ink">Venues</Link>
            </div>
          </footer>
          <BottomBar />
        </MotionProvider>
      </body>
    </html>
  );
}
