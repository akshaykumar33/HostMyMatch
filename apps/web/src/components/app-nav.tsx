"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { Home, MapPin, PlusCircle, Trophy, UserRound, type LucideIcon } from "lucide-react";
import { Logo } from "./brand";

// The five areas of the product (design system §7). Same order on desktop and phone.
const items: { href: string; label: string; icon: LucideIcon; match: (p: string) => boolean }[] = [
  { href: "/", label: "Home", icon: Home, match: (p) => p === "/" || p.startsWith("/c/") },
  { href: "/tournaments", label: "Play", icon: Trophy, match: (p) => p === "/tournaments" || (p.startsWith("/tournaments/") && p !== "/tournaments/new") },
  { href: "/host", label: "Host", icon: PlusCircle, match: (p) => p.startsWith("/host") || p === "/tournaments/new" },
  { href: "/venues", label: "Venues", icon: MapPin, match: (p) => p.startsWith("/venues") },
  { href: "/account", label: "Account", icon: UserRound, match: (p) => p.startsWith("/account") || p.startsWith("/invite") },
];

// Reading the URL needs a Suspense boundary (Next.js 16): the bars render once with no active tab as
// the static fallback, then highlight the active tab. Same markup, so nothing shifts.
export function TopBar() {
  return <Suspense fallback={<TopBarView path="" />}><TopBarLive /></Suspense>;
}
function TopBarLive() {
  return <TopBarView path={usePathname()} />;
}
function TopBarView({ path }: { path: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-night/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link href="/" aria-label="HostMyMatch home"><Logo /></Link>
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {items.map(({ href, label, icon: Icon, match }) => {
            const active = match(path);
            return (
              <Link key={href} href={href} aria-current={active ? "page" : undefined}
                className={`relative flex h-16 items-center gap-2 px-4 text-[15px] font-medium transition-colors ${active ? "text-chalk" : "text-mist hover:text-chalk"}`}>
                <Icon size={18} strokeWidth={2} aria-hidden />
                {label}
                {active && <span aria-hidden className="absolute inset-x-3 bottom-0 h-[3px] bg-volt" style={{ transform: "skewX(-12deg)" }} />}
              </Link>
            );
          })}
        </nav>
        <Link href="/tournaments/new" className="chip hidden h-10 items-center bg-volt px-5 text-sm font-bold text-night hover:brightness-95 md:inline-flex">
          Host a tournament
        </Link>
      </div>
    </header>
  );
}

/** Phone navigation: a bottom tab bar, thumb-reachable, with labels (never icons alone). */
export function BottomBar() {
  return <Suspense fallback={<BottomBarView path="" />}><BottomBarLive /></Suspense>;
}
function BottomBarLive() {
  return <BottomBarView path={usePathname()} />;
}
function BottomBarView({ path }: { path: string }) {
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-night/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <ul className="grid grid-cols-5">
        {items.map(({ href, label, icon: Icon, match }) => {
          const active = match(path);
          return (
            <li key={href}>
              <Link href={href} aria-current={active ? "page" : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium ${active ? "text-volt" : "text-mist"}`}>
                <Icon size={22} strokeWidth={active ? 2.4 : 2} aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
