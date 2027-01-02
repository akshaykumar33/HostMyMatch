"use client";

import Link from "next/link";
import { ArrowRight, Crown } from "@phosphor-icons/react/dist/ssr";
import { FORMATS, addTournaments, champion, progress, removeTournaments } from "@/lib/tournaments";
import { exampleTournaments, isExample } from "@/lib/examples";
import { ExampleChip } from "@/components/example-chip";
import { useTournaments } from "@/lib/use-tournaments";
import { sportById } from "@hostmymatch/competition-engine";
import { FieldArt } from "@/components/field-art";
import { SportTile } from "@/lib/sport-icons";
import { surfaceForFamily } from "@/lib/themes";
import { StatusChip, statusOf } from "@/components/status-chip";

const loadExamples = () => addTournaments(exampleTournaments(Date.now()));

export function TournamentList() {
  const list = useTournaments();

  if (list === null) return <p className="mt-10 text-ink-3">Loading your tournaments…</p>;

  if (list.length === 0) {
    return (
      <div className="mt-10 rounded-card border border-dashed border-line-strong px-6 py-14 text-center">
        <p className="headline text-3xl">No tournaments yet</p>
        <p className="mx-auto mt-3 max-w-[44ch] text-ink-2">
          Pick a sport and a format, add your teams or players, and you get a bracket or table to run your event from.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/tournaments/new" className="btn btn-lg btn-accent max-sm:!px-4">
            Create your first tournament <ArrowRight weight="bold" size={18} aria-hidden />
          </Link>
          <button type="button" onClick={loadExamples} className="btn btn-lg btn-quiet">Load examples</button>
        </div>
        <p className="mx-auto mt-4 max-w-[44ch] text-sm text-ink-3">Examples are invented. They stay in this browser, and you can remove them at any time.</p>
      </div>
    );
  }

  const examples = list.filter(isExample).length;

  return (
    <>
    <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
      <p className="tabular text-sm text-ink-2">{list.length} tournament{list.length === 1 ? "" : "s"}{examples > 0 && `, ${examples} of them examples`}</p>
      {examples > 0
        ? <button type="button" onClick={() => removeTournaments(isExample)} className="btn btn-quiet">Remove examples</button>
        : <button type="button" onClick={loadExamples} className="btn btn-quiet">Load examples</button>}
    </div>
    <ul className="mt-4 grid gap-3">
      {list.map((t) => {
        const p = progress(t);
        const champ = champion(t);
        const format = FORMATS.find((f) => f.id === t.format)?.name ?? t.format;
        const surface = surfaceForFamily(sportById(t.sport).family);
        const pct = p.total ? Math.round((p.played / p.total) * 100) : 0;
        return (
          <li key={t.id}>
            <Link href={`/tournaments/${t.id}`} className="card card-hover group grid overflow-hidden text-ink sm:grid-cols-[180px_minmax(0,1fr)_auto] sm:items-center">
              <span className="relative isolate flex h-16 items-center overflow-hidden bg-field px-5 text-field-ink sm:h-full sm:min-h-32 sm:justify-center">
                <FieldArt {...(surface ? { theme: surface } : {})} className="absolute -right-1/4 top-1/2 -z-10 w-[150%] -translate-y-1/2 opacity-25" />
                <SportTile sport={t.sport} size={64} />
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
                {champ && <span className="flex items-center gap-1.5 text-sm font-semibold text-accent-text"><Crown weight="duotone" size={16} aria-hidden /> {champ.name}</span>}
                {isExample(t) && <ExampleChip />}
                <StatusChip status={statusOf(p.played, p.total)} />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
    </>
  );
}
