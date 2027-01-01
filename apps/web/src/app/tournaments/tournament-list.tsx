"use client";

import Link from "next/link";
import { ArrowRight, Crown } from "lucide-react";
import { FORMATS, champion, progress } from "@/lib/tournaments";
import { useTournaments } from "@/lib/use-tournaments";
import { sportById } from "@hostmymatch/competition-engine";
import { FieldArt } from "@/components/field-art";
import { SportIcon } from "@/lib/sport-icons";
import { themeForFamily } from "@/lib/themes";
import { StatusChip, statusOf } from "@/components/status-chip";

export function TournamentList() {
  const list = useTournaments();

  if (list === null) return <p className="mt-10 text-ink-3">Loading your tournaments…</p>;

  if (list.length === 0) {
    return (
      <div className="mt-10 rounded-lg border border-dashed border-line-strong px-6 py-14 text-center">
        <p className="headline text-4xl">No tournaments yet</p>
        <p className="mx-auto mt-3 max-w-[44ch] text-ink-2">
          Pick a sport and a format, add your teams or players, and you get a bracket or table to run your event from.
        </p>
        <Link href="/tournaments/new" className="btn btn-lg btn-accent mt-6">
          Create your first tournament <ArrowRight size={18} aria-hidden />
        </Link>
      </div>
    );
  }

  return (
    <ul className="mt-8 grid gap-3">
      {list.map((t) => {
        const p = progress(t);
        const champ = champion(t);
        const format = FORMATS.find((f) => f.id === t.format)?.name ?? t.format;
        const theme = themeForFamily(sportById(t.sport).family);
        const pct = p.total ? Math.round((p.played / p.total) * 100) : 0;
        return (
          <li key={t.id} data-theme={theme}>
            <Link href={`/tournaments/${t.id}`} className="group grid overflow-hidden rounded-card border border-line bg-surface text-ink hover:border-line-strong sm:grid-cols-[180px_minmax(0,1fr)_auto] sm:items-center">
              <span className="relative isolate flex h-16 items-center overflow-hidden bg-field px-5 text-field-ink sm:h-full sm:min-h-32 sm:justify-center">
                <FieldArt {...(theme ? { theme } : {})} className="absolute -right-1/4 top-1/2 -z-10 w-[150%] -translate-y-1/2 opacity-25" />
                <SportIcon sport={t.sport} size={44} />
              </span>
              <span className="min-w-0 px-5 py-4">
                <span className="headline block truncate text-3xl group-hover:text-accent-text">{t.name}</span>
                <span className="mt-1 block text-sm text-ink-2">{t.game || "Any sport or game"}, {format}, {t.participants.length} entrants</span>
                <span className="mt-3 flex items-center gap-3">
                  <span aria-hidden className="h-1.5 w-32 overflow-hidden rounded bg-surface-3"><span className="block h-full bg-accent" style={{ width: `${pct}%` }} /></span>
                  <span className="tabular text-xs text-ink-3">{p.played} of {p.total} matches</span>
                </span>
              </span>
              <span className="flex items-center gap-3 px-5 pb-4 sm:pb-0">
                {champ && <span className="flex items-center gap-1.5 text-sm font-semibold text-accent-text"><Crown size={16} aria-hidden /> {champ.name}</span>}
                <StatusChip status={statusOf(p.played, p.total)} />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
