import type { Metadata, Viewport } from "next";
import { ViewTransition } from "react";
import { Anybody, Baloo_2, Big_Shoulders, Bricolage_Grotesque, Familjen_Grotesk, Fredoka, Instrument_Sans, Saira } from "next/font/google";
import { BottomBar, TopBar } from "@/components/app-nav";
import { MotionProvider } from "@/components/motion-provider";
import { BOOT_SCRIPT, DEFAULT_THEME } from "@/lib/themes";
import "./globals.css";

// One interface font, plus one headline font per theme. Only the default theme's headline font is
// preloaded; the browser downloads the others the first time a page uses them.
const ui = Instrument_Sans({ variable: "--font-ui", subsets: ["latin"] });
const court = Anybody({ variable: "--font-court", subsets: ["latin"], axes: ["wdth"], style: ["normal", "italic"] });
const mat = Familjen_Grotesk({ variable: "--font-mat", subsets: ["latin"], preload: false });
const stadium = Saira({ variable: "--font-stadium", subsets: ["latin"], axes: ["wdth"], style: ["normal", "italic"], preload: false });
const arena = Big_Shoulders({ variable: "--font-arena", subsets: ["latin"], preload: false });
const board = Bricolage_Grotesque({ variable: "--font-board", subsets: ["latin"], axes: ["wdth"], preload: false });
const cloud = Fredoka({ variable: "--font-cloud", subsets: ["latin"], preload: false });
const candy = Baloo_2({ variable: "--font-candy", subsets: ["latin"], preload: false });
const fonts = [ui, court, mat, stadium, arena, board, cloud, candy].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  title: { default: "HostMyMatch", template: "%s | HostMyMatch" },
  description: "Run badminton, martial arts and team sport tournaments: draws, brackets, tables and scores for every sport and esport.",
  applicationName: "HostMyMatch",
  appleWebApp: { capable: true, title: "HostMyMatch", statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#07201a", width: "device-width", initialScale: 1, viewportFit: "cover" };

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
          <ViewTransition default="none" update="page">
            <main id="main" className="min-w-0">{children}</main>
          </ViewTransition>
          <footer className="border-t border-line pb-28 md:pb-0">
            <p className="mx-auto max-w-7xl px-4 py-6 text-sm text-ink-3 sm:px-6">HostMyMatch is a prototype. Real results always show their source.</p>
          </footer>
          <BottomBar />
        </MotionProvider>
      </body>
    </html>
  );
}
