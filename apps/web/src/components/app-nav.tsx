"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { Compass, House, PlusCircle, Trophy, UserCircle } from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import * as m from "motion/react-m";
import { AppearanceMenu } from "./appearance-menu";
import { Logo } from "./brand";

// The five areas of the product (design system §7). Same order on desktop and phone.
const items: { href: string; label: string; icon: Icon; match: (p: string) => boolean }[] = [
  { href: "/", label: "Home", icon: House, match: (p) => p === "/" },
  { href: "/explore", label: "Explore", icon: Compass, match: (p) => p.startsWith("/explore") || p.startsWith("/c/") },
  { href: "/tournaments", label: "Play", icon: Trophy, match: (p) => p === "/tournaments" || (p.startsWith("/tournaments/") && p !== "/tournaments/new") },
  { href: "/host", label: "Host", icon: PlusCircle, match: (p) => p.startsWith("/host") || p === "/tournaments/new" },
  { href: "/account", label: "Account", icon: UserCircle, match: (p) => p.startsWith("/account") || p.startsWith("/invite") },
];

/** Asks the layout for the page fade. */
const PAGE_FADE = ["page"];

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
    <header className="glass sticky top-0 z-40 border-b border-line" style={{ viewTransitionName: "top-bar" }}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" aria-label="HostMyMatch home" className="py-1"><Logo /></Link>
        <nav aria-label="Main" className="hidden items-center md:flex">
          {items.map(({ href, label, icon: Icon, match }) => {
            const active = match(path);
            return (
              <Link key={href} href={href} transitionTypes={PAGE_FADE} aria-current={active ? "page" : undefined}
                className={`relative flex h-11 items-center gap-2 px-3 lg:px-4 text-[15px] font-semibold transition-colors ${active ? "text-ink" : "text-ink-2 hover:text-ink"}`}>
                {active && <m.span layoutId="top-pill" aria-hidden className="absolute inset-0 rounded-full bg-surface-3" />}
                <Icon size={20} weight={active ? "fill" : "duotone"} aria-hidden className="relative hidden lg:block" />
                <span className="relative">{label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-1">
          <AppearanceMenu />
          <Link href="/tournaments/new" className="btn btn-accent hidden text-sm lg:inline-flex">Create tournament</Link>
        </div>
      </div>
    </header>
  );
}

/** Phone navigation: a floating tab bar, thumb-reachable, with labels (never icons alone). */
export function BottomBar() {
  return <Suspense fallback={<BottomBarView path="" />}><BottomBarLive /></Suspense>;
}
function BottomBarLive() {
  return <BottomBarView path={usePathname()} />;
}
function BottomBarView({ path }: { path: string }) {
  return (
    <nav aria-label="Main" style={{ viewTransitionName: "tab-bar" }}
      className="glass fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 rounded-full border border-line p-1 shadow-xl md:hidden">
      <ul className="grid grid-cols-5">
        {items.map(({ href, label, icon: Icon, match }) => {
          const active = match(path);
          return (
            <li key={href}>
              <Link href={href} transitionTypes={PAGE_FADE} aria-current={active ? "page" : undefined}
                className={`relative flex h-14 flex-col items-center justify-center gap-0.5 text-xs font-semibold ${active ? "text-accent-text" : "text-ink-2"}`}>
                {active && <m.span layoutId="tab-pill" aria-hidden className="absolute inset-0 rounded-full bg-surface-3" />}
                <Icon size={22} weight={active ? "fill" : "duotone"} aria-hidden className="relative" />
                <span className="relative">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
