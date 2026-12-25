"use client";

import Link from "next/link";
import { FORMATS, champion, progress } from "@/lib/tournaments";
import { useTournaments } from "@/lib/use-tournaments";
import { StatusChip, statusOf } from "@/components/status-chip";

export function TournamentList() {
  const list = useTournaments();

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="display text-5xl font-black">Tournaments</h1>
        <Link href="/tournaments/new" className="chip inline-flex h-11 items-center bg-signal px-6 text-sm font-bold text-[#14162b] hover:brightness-95">
          Create tournament
        </Link>
      </div>

      {list === null ? (
        <p className="mt-10 text-ink-3">Loading your tournaments…</p>
      ) : list.length === 0 ? (
        <div className="mt-10 rounded-lg border border-dashed border-line-strong px-6 py-14 text-center">
          <p className="display text-3xl font-black">No tournaments yet</p>
          <p className="mx-auto mt-2 max-w-[44ch] text-ink-2">
            Pick a format, add your teams or players, and you get a live bracket or table to run your event from.
          </p>
          <Link href="/tournaments/new" className="chip mt-6 inline-flex h-11 items-center bg-signal px-6 text-sm font-bold text-[#14162b]">
            Create your first tournament
          </Link>
        </div>
      ) : (
        <ul className="mt-8 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
          {list.map((t) => {
            const p = progress(t);
            const champ = champion(t);
            const format = FORMATS.find((f) => f.id === t.format)?.name ?? t.format;
            return (
              <li key={t.id}>
                <Link href={`/tournaments/${t.id}`} className="grid gap-x-6 gap-y-1 px-5 py-4 hover:bg-surface-2 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center">
                  <span className="min-w-0">
                    <span className="block truncate text-lg font-semibold">{t.name}</span>
                    <span className="block text-sm text-ink-3">
                      {t.game || "Any sport or game"}, {format}, {t.participants.length} entrants
                    </span>
                  </span>
                  <span className="tabular text-sm text-ink-2">
                    {champ ? <>Won by <b className="text-ink">{champ.name}</b></> : `${p.played} of ${p.total} matches`}
                  </span>
                  <StatusChip status={statusOf(p.played, p.total)} />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
