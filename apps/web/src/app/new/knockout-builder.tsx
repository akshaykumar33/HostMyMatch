"use client";

import { useId, useMemo, useState, useSyncExternalStore } from "react";
import {
  drawFromSeeds,
  InvalidResultError,
  matchId,
  resolveKnockout,
  roundName,
  type KnockoutMatch,
  type MatchResult,
  type Participant,
} from "@hostmymatch/competition-engine";
import { Bracket } from "@/components/bracket";

const PALETTE = ["#1f4e9c", "#c8362b", "#14632f", "#7a3fa0", "#b8650a", "#0e6f73", "#8a1c4a", "#3d4a5c"];
const STORAGE_KEY = "hmm:new-knockout:v1";

type Saved = { name: string; draw: (Participant | null)[]; results: Record<string, MatchResult> };

function toParticipants(text: string): Participant[] {
  const names = text.split("\n").map((s) => s.trim()).filter(Boolean);
  return names.map((name, i) => ({
    id: `t${i + 1}`,
    name,
    code: name.replace(/[^\p{L}\p{N}]/gu, "").slice(0, 3).toUpperCase() || `T${i + 1}`,
    color: PALETTE[i % PALETTE.length]!,
  }));
}

function shuffle<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Removes results in later rounds that depended on the given match. */
function withoutDownstream(results: Record<string, MatchResult>, match: KnockoutMatch, rounds: number) {
  const next = { ...results };
  let index = match.index;
  for (let r = match.round + 1; r <= rounds; r++) {
    index = Math.floor(index / 2);
    delete next[matchId(r, index)];
  }
  return next;
}

// The saved bracket lives in localStorage, read as an external store. The snapshot is the raw
// string so its identity is stable between renders; the server snapshot is `undefined`, which
// renders the loading state until the browser value is available. Storage can be unavailable
// (private mode, blocked site data): the bracket then simply lives for this page view.
const listeners = new Set<() => void>();
let cached: string | null | undefined;

function readStored(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== STORAGE_KEY) return;
    cached = undefined;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): string | null {
  if (cached === undefined) cached = readStored();
  return cached;
}

function writeStored(value: Saved | null) {
  cached = value ? JSON.stringify(value) : null;
  try {
    if (cached) localStorage.setItem(STORAGE_KEY, cached);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage unavailable: keep the in-memory copy */
  }
  listeners.forEach((l) => l());
}

function parseSaved(raw: string | null): Saved | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Saved;
    resolveKnockout(value.draw, value.results); // discard anything the engine rejects
    return value;
  } catch {
    return null;
  }
}

export function KnockoutBuilder() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, () => undefined);
  const saved = useMemo(() => (raw === undefined ? null : parseSaved(raw)), [raw]);

  if (raw === undefined) return <p className="text-sm text-ink-3">Loading…</p>;
  return saved ? (
    <Run saved={saved} onChange={writeStored} onReset={() => writeStored(null)} />
  ) : (
    <Setup onCreate={writeStored} />
  );
}

function Setup({ onCreate }: { onCreate: (s: Saved) => void }) {
  const ids = useId();
  const [name, setName] = useState("");
  const [teams, setTeams] = useState("");
  const [order, setOrder] = useState<"seeded" | "random">("seeded");
  const [error, setError] = useState<string | null>(null);
  const participants = toParticipants(teams);
  const slots = participants.length < 2 ? 0 : 2 ** Math.ceil(Math.log2(participants.length));
  const byes = slots - participants.length;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (participants.length < 2) return setError("Add at least two teams, one per line.");
    if (participants.length > 64) return setError("This prototype supports up to 64 teams.");
    const lower = participants.map((p) => p.name.toLowerCase());
    if (new Set(lower).size !== lower.length) return setError("Two teams have the same name. Make each name unique.");
    const seeded = order === "random" ? shuffle(participants) : participants;
    onCreate({ name: name.trim() || "Knockout", draw: drawFromSeeds(seeded), results: {} });
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px]" noValidate>
      <div className="grid min-w-0 gap-5">
        <div className="grid gap-2">
          <label htmlFor={`${ids}-name`} className="text-sm font-semibold">Competition name</label>
          <input
            id={`${ids}-name`}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Inter-department cricket cup"
            className="h-11 rounded-md border border-line-strong bg-surface px-3 outline-none focus:border-ink"
          />
        </div>
        <div className="grid gap-2">
          <label htmlFor={`${ids}-teams`} className="text-sm font-semibold">Teams, one per line</label>
          <p id={`${ids}-teams-hint`} className="text-sm text-ink-3">
            List them strongest first if you want seeding. Seed 1 and seed 2 can only meet in the final.
          </p>
          <textarea
            id={`${ids}-teams`}
            aria-describedby={`${ids}-teams-hint ${ids}-err`}
            aria-invalid={error ? true : undefined}
            value={teams}
            onChange={(e) => { setTeams(e.target.value); setError(null); }}
            rows={10}
            className="rounded-md border border-line-strong bg-surface px-3 py-2 font-mono text-sm leading-6 outline-none focus:border-ink"
          />
        </div>
        <fieldset className="grid gap-2">
          <legend className="text-sm font-semibold">Draw</legend>
          <div className="flex flex-wrap gap-2">
            {(["seeded", "random"] as const).map((o) => (
              <label key={o} className={`flex h-11 cursor-pointer items-center gap-2 rounded-md border px-4 text-sm ${order === o ? "border-ink bg-surface" : "border-line-strong"}`}>
                <input type="radio" name="order" value={o} checked={order === o} onChange={() => setOrder(o)} className="accent-[var(--ink)]" />
                {o === "seeded" ? "Seeded, in the order listed" : "Random draw"}
              </label>
            ))}
          </div>
        </fieldset>
        <p id={`${ids}-err`} aria-live="polite" className="min-h-5 text-sm font-medium text-brand">{error}</p>
        <div>
          <button type="submit" className="h-11 rounded-md bg-ink px-5 text-sm font-semibold text-paper hover:opacity-90">
            Generate bracket
          </button>
        </div>
      </div>

      <aside className="h-fit rounded-xl border border-line bg-surface p-5">
        <h2 className="text-sm font-semibold">Preview</h2>
        <dl className="mt-4 grid grid-cols-2 gap-y-3 text-sm">
          <dt className="text-ink-3">Teams</dt><dd className="tabular text-right font-semibold">{participants.length}</dd>
          <dt className="text-ink-3">Bracket size</dt><dd className="tabular text-right font-semibold">{slots || "—"}</dd>
          <dt className="text-ink-3">Byes</dt><dd className="tabular text-right font-semibold">{slots ? byes : "—"}</dd>
          <dt className="text-ink-3">Matches</dt><dd className="tabular text-right font-semibold">{participants.length >= 2 ? participants.length - 1 : "—"}</dd>
          <dt className="text-ink-3">Rounds</dt><dd className="tabular text-right font-semibold">{slots ? Math.log2(slots) : "—"}</dd>
        </dl>
        {byes > 0 && <p className="mt-4 text-sm text-ink-2">The top {byes} seed{byes > 1 ? "s" : ""} skip round one.</p>}
      </aside>
    </form>
  );
}

function Run({ saved, onChange, onReset }: { saved: Saved; onChange: (s: Saved) => void; onReset: () => void }) {
  const state = useMemo(() => resolveKnockout(saved.draw, saved.results), [saved]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = state.rounds.flat().find((m) => m.id === selectedId) ?? null;
  const total = state.rounds.length;
  const played = Object.keys(saved.results).length;
  const toPlay = saved.draw.filter(Boolean).length - 1;

  function save(match: KnockoutMatch, result: MatchResult | null) {
    let results = withoutDownstream(saved.results, match, total);
    if (result) results = { ...results, [match.id]: result };
    else delete results[match.id];
    resolveKnockout(saved.draw, results); // throws InvalidResultError on a bad result
    onChange({ ...saved, results });
    setSelectedId(null);
  }

  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="display text-4xl font-extrabold uppercase leading-none">{saved.name}</h2>
          <p className="tabular mt-2 text-sm text-ink-2">
            {played} of {toPlay} matches played{state.champion ? ` · ${state.champion.name} win` : ""}
          </p>
        </div>
        <button type="button" onClick={() => { if (confirmReset()) onReset(); }} className="h-10 rounded-md border border-line-strong px-4 text-sm font-medium hover:border-ink">
          Start over
        </button>
      </div>
      <p className="text-sm text-ink-3">Select a match outlined in red to report its result. Saved in this browser only.</p>
      <div className="rounded-xl border border-line bg-surface p-3 sm:p-5">
        <Bracket state={state} onSelect={(m) => setSelectedId(m.id)} selectedId={selectedId} />
      </div>
      {selected && (
        <ReportPanel
          key={selected.id}
          match={selected}
          title={roundName(selected.round, total)}
          onSave={(r) => save(selected, r)}
          onClose={() => setSelectedId(null)}
          clears={selected.round < total && state.rounds.slice(selected.round).some((round) => round.some((m) => m.status === "complete"))}
        />
      )}
    </div>
  );
}

// Inline confirm keeps this prototype dependency-free; a real dialog arrives with the design system.
function confirmReset() {
  return typeof window === "undefined" ? false : window.confirm("Delete this bracket and all its results?");
}

function ReportPanel({
  match, title, onSave, onClose, clears,
}: {
  match: KnockoutMatch; title: string; onSave: (r: MatchResult | null) => void; onClose: () => void; clears: boolean;
}) {
  const ids = useId();
  const [home, setHome] = useState(match.result?.home?.toString() ?? "");
  const [away, setAway] = useState(match.result?.away?.toString() ?? "");
  const [penHome, setPenHome] = useState(match.result?.penalties?.home?.toString() ?? "");
  const [penAway, setPenAway] = useState(match.result?.penalties?.away?.toString() ?? "");
  const [error, setError] = useState<string | null>(null);
  const level = home !== "" && home === away;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const n = (s: string) => (s.trim() === "" ? NaN : Number(s));
    const result: MatchResult = { home: n(home), away: n(away) };
    if (level) result.penalties = { home: n(penHome), away: n(penAway) };
    try {
      if ([result.home, result.away].some((v) => !Number.isInteger(v) || v < 0)) throw new InvalidResultError("Enter both scores as whole numbers.");
      if (level && [result.penalties!.home, result.penalties!.away].some((v) => !Number.isInteger(v) || v < 0))
        throw new InvalidResultError("A level knockout match needs a shoot-out score.");
      onSave(result);
    } catch (err) {
      setError(err instanceof InvalidResultError ? sentence(err.message) : "That result could not be saved.");
    }
  }

  const input = "tabular h-12 w-16 rounded-md border border-line-strong bg-surface text-center text-xl font-semibold outline-none focus:border-ink";

  return (
    <section aria-labelledby={`${ids}-h`} className="rounded-xl border border-ink bg-surface p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-3">{title}</p>
          <h3 id={`${ids}-h`} className="mt-1 text-lg font-semibold">{match.home?.name} v {match.away?.name}</h3>
        </div>
        <button type="button" onClick={onClose} className="h-9 rounded-md px-3 text-sm text-ink-2 hover:bg-surface-2">Close</button>
      </div>
      <form onSubmit={submit} className="mt-4 grid gap-4" noValidate>
        <div className="flex flex-wrap items-end gap-3">
          <label className="grid gap-1 text-sm">{match.home?.name}<input inputMode="numeric" value={home} onChange={(e) => { setHome(e.target.value); setError(null); }} className={input} autoFocus /></label>
          <span aria-hidden className="pb-3 text-ink-3">–</span>
          <label className="grid gap-1 text-sm">{match.away?.name}<input inputMode="numeric" value={away} onChange={(e) => { setAway(e.target.value); setError(null); }} className={input} /></label>
        </div>
        {level && (
          <fieldset className="flex flex-wrap items-end gap-3">
            <legend className="mb-1 text-sm font-semibold">Level after play: penalty shoot-out</legend>
            <label className="grid gap-1 text-sm">{match.home?.name}<input inputMode="numeric" value={penHome} onChange={(e) => setPenHome(e.target.value)} className={input} /></label>
            <span aria-hidden className="pb-3 text-ink-3">–</span>
            <label className="grid gap-1 text-sm">{match.away?.name}<input inputMode="numeric" value={penAway} onChange={(e) => setPenAway(e.target.value)} className={input} /></label>
          </fieldset>
        )}
        {clears && <p className="text-sm text-ink-2">Changing this result clears later results that depended on it.</p>}
        <p aria-live="polite" className="min-h-5 text-sm font-medium text-brand">{error}</p>
        <div className="flex flex-wrap gap-2">
          <button type="submit" className="h-11 rounded-md bg-ink px-5 text-sm font-semibold text-paper hover:opacity-90">Save result</button>
          {match.status === "complete" && (
            <button type="button" onClick={() => onSave(null)} className="h-11 rounded-md border border-line-strong px-4 text-sm font-medium hover:border-ink">
              Clear result
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1) + (s.endsWith(".") ? "" : ".");
