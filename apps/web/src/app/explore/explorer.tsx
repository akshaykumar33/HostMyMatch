"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Crown, MagnifyingGlass } from "@phosphor-icons/react/dist/ssr";
import { sportById } from "@hostmymatch/competition-engine";
import { ExampleChip } from "@/components/example-chip";
import { StatusChip, statusOf } from "@/components/status-chip";
import { exampleTournaments, isExample } from "@/lib/examples";
import { NO_FILTERS, readFilters, search, SORTS, STATUSES, writeFilters, type Filters, type Listing } from "@/lib/explore";
import { SPORTS_BY_FOCUS } from "@/lib/sport-info";
import { SportIcon } from "@/lib/sport-icons";
import { addTournaments, champion, FORMATS, progress, type Tournament } from "@/lib/tournaments";
import { useTournaments } from "@/lib/use-tournaments";

const sportName = (id: string) => sportById(id).name;
const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

function toListing(t: Tournament): Listing {
  const p = progress(t);
  const champ = champion(t);
  return {
    href: `/tournaments/${t.id}`, name: t.name, sport: sportById(t.sport).id, game: t.game, format: t.format, status: statusOf(p.played, p.total),
    date: t.createdAt, when: `Created ${dateFmt.format(new Date(t.createdAt))}`, entrants: t.participants.length, entrantWord: "entrants",
    ...(champ ? { winner: champ.name } : {}), people: t.participants.map((x) => x.name), kind: isExample(t) ? "example" : "own",
  };
}

const fromAddress = (search: string) => { const p = new URLSearchParams(search); return readFilters((k) => p.get(k), SPORTS_BY_FOCUS); };

/** Reports the address when a link or the back button changes it. Kept apart so the page itself stays static. */
function AddressWatch({ onAddress }: { onAddress: (query: string) => void }) {
  const query = useSearchParams().toString();
  useEffect(() => onAddress(query), [query, onAddress]);
  return null;
}

export function Explorer({ real }: { real: Listing[] }) {
  const mine = useTournaments();
  const [filters, setFilters] = useState(NO_FILTERS);
  const all = useMemo(() => [...real, ...(mine ?? []).map(toListing)], [real, mine]);
  const shown = useMemo(() => search(all, filters, sportName), [all, filters]);
  const searchBox = useRef<HTMLInputElement>(null);

  // This component holds the filters. The address is a copy, so a search can be shared and reopened.
  // Our own writes come back through the router late and out of step; `written` tells them apart from
  // a real change of address, which is the only thing that may replace what the person picked.
  const written = useRef<string[]>([]);
  const touched = useRef(false);
  const first = useRef(true);
  const apply = useCallback((next: Filters) => { touched.current = true; setFilters(next); }, []);
  const set = (change: Partial<Filters>) => { touched.current = true; setFilters((f) => ({ ...f, ...change })); };

  const onAddress = useCallback((query: string) => {
    const own = written.current.indexOf(query);
    if (own >= 0) { written.current.splice(0, own + 1); return; }
    const early = first.current && touched.current;
    first.current = false;
    if (early) return; // picked before the page was ready: that wins over the address
    touched.current = false;
    setFilters(fromAddress(query));
  }, []);

  // Wait for a pause in typing: browsers limit how often a page may rewrite its address.
  useEffect(() => {
    if (!touched.current) return;
    const timer = setTimeout(() => {
      const query = writeFilters(filters);
      if (query === window.location.search) return;
      written.current.push(query.slice(1));
      window.history.replaceState(null, "", `${window.location.pathname}${query}`);
    }, 200);
    return () => clearTimeout(timer);
  }, [filters]);

  // On a slow phone people can search before this code has loaded. Take over what is already there.
  const adopt = useCallback((form: HTMLFormElement | null) => {
    if (!form) return;
    const early = new FormData(form);
    const typed = readFilters((k) => { const v = early.get(k); return typeof v === "string" ? v : null; }, SPORTS_BY_FOCUS);
    if (writeFilters(typed)) apply(typed);
  }, [apply]);

  const sports = SPORTS_BY_FOCUS.filter((s) => s.id === filters.sport || all.some((l) => l.sport === s.id));
  const narrowed = Boolean(filters.q || filters.sport || filters.format || filters.status);
  const clear = () => { apply({ ...NO_FILTERS, sort: filters.sort }); searchBox.current?.focus(); };
  const hasExamples = all.some((l) => l.kind === "example");

  return (
    <>
      <Suspense fallback={null}><AddressWatch onAddress={onAddress} /></Suspense>
      <form ref={adopt} role="search" aria-label="Tournaments" onSubmit={(e) => e.preventDefault()} className="mt-8 grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-x-4 lg:grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,1fr))]">
        <label className="col-span-2 grid gap-2 lg:col-span-1">
          <span className="text-sm font-semibold">Search</span>
          <span className="relative">
            <MagnifyingGlass weight="duotone" size={18} aria-hidden className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-3" />
            <input ref={searchBox} type="search" name="q" maxLength={100} autoComplete="off" value={filters.q} onChange={(e) => set({ q: e.target.value })} placeholder="Event, player or place" className="field w-full" style={{ paddingLeft: "2.75rem" }} />
          </span>
        </label>
        <Pick label="Sport" name="sport" value={filters.sport} any="All sports" options={sports} onPick={(sport) => set({ sport })} />
        <Pick label="Format" name="format" value={filters.format} any="All formats" options={FORMATS} onPick={(format) => set({ format })} />
        <Pick label="Status" name="status" value={filters.status} any="Any status" options={STATUSES} onPick={(status) => set({ status })} />
        <Pick label="Sort by" name="sort" value={filters.sort} options={SORTS} onPick={(sort) => set({ sort: sort as Filters["sort"] })} />
      </form>

      <div className="mt-6 flex min-h-11 flex-wrap items-center justify-between gap-3">
        <h2 className="sr-only">Results</h2>
        <p role="status" className="tabular text-sm text-ink-2">
          {narrowed ? `${shown.length} of ${all.length} tournaments match` : `${all.length} tournaments`}
        </p>
        {narrowed && shown.length > 0 && <button type="button" onClick={clear} className="btn btn-quiet">Clear filters</button>}
      </div>

      {shown.length === 0 ? (
        <div className="mt-2 rounded-card border border-dashed border-line-strong px-6 py-12 text-center">
          <p className="headline text-2xl">Nothing matches that</p>
          <p className="mx-auto mt-2 max-w-[44ch] text-ink-2">Check the spelling, or widen the sport, format or status.</p>
          <button type="button" onClick={clear} className="btn btn-accent mt-6">Clear filters</button>
        </div>
      ) : (
        <ul className="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((l) => <li key={l.href}><Card l={l} /></li>)}
        </ul>
      )}

      {mine !== null && !hasExamples && (
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-card border border-line bg-surface p-5">
          <p className="max-w-[56ch] text-ink-2">Tournaments you create show up here too. To see a fuller list, load the invented examples. They stay on this device and are marked.</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/tournaments/new" className="btn btn-accent">Create tournament</Link>
            <button type="button" onClick={() => addTournaments(exampleTournaments(Date.now()))} className="btn btn-quiet">Load examples</button>
          </div>
        </div>
      )}
    </>
  );
}

function Pick({ label, name, value, any, options, onPick }: {
  label: string; name: string; value: string; any?: string; options: readonly { id: string; name: string }[]; onPick: (id: string) => void;
}) {
  return (
    <label className="grid min-w-0 gap-2">
      <span className="text-sm font-semibold">{label}</span>
      <select name={name} className="field w-full" value={value} onChange={(e) => onPick(e.target.value)}>
        {any && <option value="">{any}</option>}
        {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
      </select>
    </label>
  );
}

function Card({ l }: { l: Listing }) {
  const format = FORMATS.find((f) => f.id === l.format)?.name;
  return (
    <Link href={l.href} className="card card-hover group flex h-full flex-col gap-4 p-5 text-ink">
      <span className="flex items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-2 text-sm font-semibold text-ink-2">
          <SportIcon sport={l.sport} size={24} className="shrink-0 text-accent-text" />
          <span className="truncate">{l.game || sportName(l.sport)}</span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          {l.kind === "example" && <ExampleChip />}
          {l.kind === "real" && <span className="chip bg-surface-2 px-2.5 py-1 text-xs font-semibold text-ink-2">Real results</span>}
        </span>
      </span>
      <span className="headline block text-xl leading-snug group-hover:text-accent-text">{l.name}</span>
      <span className="text-sm text-ink-2">{format}, {l.entrants} {l.entrantWord}<br />{[l.place, l.when].filter(Boolean).join(", ")}</span>
      <span className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
        <StatusChip status={l.status} />
        {l.winner && <span className="flex min-w-0 items-center gap-1.5 text-sm font-semibold text-accent-text"><Crown weight="duotone" size={16} aria-hidden className="shrink-0" /><span className="sr-only">Winner:</span> {l.winner}</span>}
      </span>
    </Link>
  );
}
