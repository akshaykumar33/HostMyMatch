import type { Metadata, Viewport } from "next";
import { Inter_Tight, Saira } from "next/font/google";
import { BottomBar, TopBar } from "@/components/app-nav";
import "./globals.css";

// Saira (variable width and weight) for headlines and numerals; Inter Tight for the interface.
const display = Saira({ variable: "--font-display", subsets: ["latin"], axes: ["wdth"], style: ["normal", "italic"] });
const ui = Inter_Tight({ variable: "--font-ui", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "HostMyMatch", template: "%s | HostMyMatch" },
  description: "Host tournaments, casual matches and venue bookings for every sport and esport.",
};

export const viewport: Viewport = { themeColor: "#090b10", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${ui.variable} h-full antialiased`}>
      <body className="min-h-full">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-volt focus:px-4 focus:py-2 focus:text-night">
          Skip to content
        </a>
        <TopBar />
        <main id="main" className="min-w-0 pb-24 md:pb-0">{children}</main>
        <footer className="hidden border-t border-line md:block">
          <p className="mx-auto max-w-7xl px-6 py-6 text-sm text-fog">Prototype. Real results always show their source.</p>
        </footer>
        <BottomBar />
      </body>
    </html>
  );
}
