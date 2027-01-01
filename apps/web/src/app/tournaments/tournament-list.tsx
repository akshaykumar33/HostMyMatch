"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Crown } from "lucide-react";
import { FORMATS, champion, progress } from "@/lib/tournaments";
import { useTournaments } from "@/lib/use-tournaments";
import { photoForSport, photoUrl } from "@/lib/photos";
import { StatusChip, statusOf } from "@/components/status-chip";

export function TournamentList() {
  const list = useTournaments();

  if (list === null) return <p className="mt-10 text-ink-3">Loading your tournaments…</p>;

  if (list.length === 0) {
    return (
      <div className="mt-10 rounded-lg border border-dashed border-line-strong px-6 py-14 text-center">
        <p className="headline text-4xl">No tournaments yet</p>
        <p className="mx-auto mt-3 max-w-[44ch] text-ink-2">
          Pick a sport and a format, add your teams or players, and you get a live bracket or table to run your event from.
        </p>
        <Link href="/tournaments/new" className="chip mt-6 inline-flex h-12 items-center gap-2 bg-accent px-7 font-bold text-accent-ink">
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
        const pct = p.total ? Math.round((p.played / p.total) * 100) : 0;
        return (
          <li key={t.id}>
            <Link href={`/tournaments/${t.id}`} className="group grid overflow-hidden rounded-lg bg-surface ring-1 ring-line hover:ring-accent-text sm:grid-cols-[180px_minmax(0,1fr)_auto] sm:items-center">
              <span className="relative hidden h-full min-h-28 overflow-hidden sm:block" style={{ clipPath: "polygon(0 0,100% 0,calc(100% - 22px) 100%,0 100%)" }}>
                <Image src={photoUrl(photoForSport(t.sport), 480)} alt="" fill sizes="180px" className="object-cover grayscale-[35%] transition-transform duration-500 group-hover:scale-105" />
                <span aria-hidden className="absolute inset-0 bg-field/40 mix-blend-multiply" />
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
