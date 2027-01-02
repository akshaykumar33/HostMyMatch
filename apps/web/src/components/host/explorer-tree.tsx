"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import type { Icon } from "@phosphor-icons/react";
import { CalendarDots, CaretRight, CheckCircle, FolderOpen, MagnifyingGlass, Pulse, SquaresFour, UsersThree } from "@phosphor-icons/react/dist/ssr";
import { statusOf, type Status } from "@/components/status-chip";
import { SportIcon } from "@/lib/sport-icons";
import type { Club, TournamentRow } from "@/lib/workspace";

const FOLDERS: { status: Status; name: string; icon: Icon; tone: string }[] = [
  { status: "live", name: "In progress", icon: Pulse, tone: "text-win" },
  { status: "upcoming", name: "Not started", icon: CalendarDots, tone: "text-upcoming" },
  { status: "finished", name: "Finished", icon: CheckCircle, tone: "text-ink-3" },
];

const row = "flex min-h-11 w-full items-center gap-2 rounded-lg px-2 text-left text-sm hover:bg-surface-2 lg:min-h-9";

function Folder({ label, icon, count, open, children }: { label: string; icon: ReactNode; count: number; open: boolean; children: ReactNode }) {
  return (
    <details open={open} className="tree-folder">
      <summary className={`${row} list-none font-semibold`}>
        <CaretRight size={12} weight="bold" aria-hidden className="tree-caret shrink-0 text-ink-3" />
        {icon}<span className="min-w-0 flex-1 truncate">{label}</span>
        <span className="tabular text-xs font-medium text-ink-3">{count}</span>
      </summary>
      <div className="ml-[13px] border-l border-line pl-2">{children}</div>
    </details>
  );
}

/** Clubs, their tournaments by stage and their people, as folders. Plain links and native disclosures. */
export function ExplorerTree({ clubs }: { clubs: Club[] }) {
  const path = usePathname();
  const [find, setFind] = useState("");
  const q = find.trim().toLowerCase();
  const hit = (t: TournamentRow) => !q || t.name.toLowerCase().includes(q) || t.game.toLowerCase().includes(q);
  const shown = clubs.map((c) => ({ ...c, list: (c.tournaments ?? []).filter(hit) })).filter((c) => !q || c.list.length > 0);
  const leaf = (href: string, icon: ReactNode, label: string, end?: ReactNode) => (
    <Link key={href} href={href} title={label} aria-current={path === href ? "page" : undefined}
      className={`${row} ${path === href ? "bg-surface-3 font-semibold text-ink" : "text-ink-2"}`}>
      {icon}<span className="min-w-0 flex-1 truncate">{label}</span>{end}
    </Link>
  );

  return (
    <nav aria-label="Host folders" className="grid grid-cols-[minmax(0,1fr)] gap-1">
      <label className="relative mb-2 block">
        <span className="sr-only">Find a tournament</span>
        <MagnifyingGlass size={16} weight="bold" aria-hidden className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" />
        <input type="search" className="field !min-h-11 !pl-9 text-sm" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Find a tournament" />
      </label>
      {leaf("/host", <SquaresFour size={18} weight="duotone" aria-hidden className="shrink-0 text-accent-text" />, "All clubs")}
      {shown.map((c, i) => (
        <Folder key={`${c.id}-${q ? "find" : ""}`} label={c.name} count={c.list.length} open={!!q || i === 0 || path.startsWith(`/host/${c.id}`)}
          icon={<FolderOpen size={18} weight="duotone" aria-hidden className="shrink-0 text-accent-text" />}>
          {!q && leaf(`/host/${c.id}`, <UsersThree size={18} weight="duotone" aria-hidden className="shrink-0 text-accent-text" />, "Dashboard and people")}
          {FOLDERS.map((f) => {
            const list = c.list.filter((t) => statusOf(t.played, t.total) === f.status);
            if (!list.length) return null;
            return (
              <Folder key={f.status} label={f.name} count={list.length} open={!!q || f.status === "live" || list.some((t) => path === `/host/${c.id}/${t.id}`)}
                icon={<f.icon size={17} weight="duotone" aria-hidden className={`shrink-0 ${f.tone}`} />}>
                {list.map((t) => leaf(`/host/${c.id}/${t.id}`, <SportIcon sport={t.sport ?? undefined} size={18} className="shrink-0 text-accent-text" />, t.name,
                  f.status === "live" && <span className="tabular text-xs text-ink-3"><span className="sr-only">played </span>{t.played}/{t.total}</span>))}
              </Folder>
            );
          })}
          {c.tournaments === null && <p role="alert" className="px-2 py-2 text-sm text-danger">Could not be loaded.</p>}
        </Folder>
      ))}
      {q && shown.length === 0 && <p role="status" className="px-2 py-3 text-sm text-ink-2">No tournament matches “{find.trim()}”.</p>}
    </nav>
  );
}
