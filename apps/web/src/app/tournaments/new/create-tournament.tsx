"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { recommendedSwissRounds } from "@hostmymatch/competition-engine";
import { DEFAULT_SETTINGS, FORMATS, newId, saveTournament, toParticipants, type Format, type Settings, type Tournament } from "@/lib/tournaments";

const field = "h-11 w-full rounded-md border border-line-strong bg-surface-2 px-3 text-ink outline-none focus:border-signal";
const label = "text-sm font-semibold";

function validate(name: string, names: string[], format: Format, s: Settings): string | null {
  if (!name.trim()) return "Give the tournament a name.";
  if (names.length < 2) return "Add at least two teams or players, one per line.";
  if (names.length > 128) return "This version supports up to 128 entrants.";
  const lower = names.map((n) => n.toLowerCase());
  if (new Set(lower).size !== lower.length) return "Two entrants have the same name. Make each one unique.";
  if (format === "groups") {
    if (names.length < s.groupCount * 2) return `${s.groupCount} groups need at least ${s.groupCount * 2} entrants.`;
    if (s.qualifyPerGroup === 2 && s.groupCount % 2 !== 0) return "With two going through per group, use an even number of groups.";
    if (s.groupCount * s.qualifyPerGroup < 2) return "At least two entrants must reach the knockout stage.";
  }
  if (format === "swiss" && s.swissRounds > names.length - 1) return `Swiss with ${names.length} entrants can run at most ${names.length - 1} rounds.`;
  return null;
}

export function CreateTournament() {
  const router = useRouter();
  const ids = useId();
  const [name, setName] = useState("");
  const [game, setGame] = useState("");
  const [format, setFormat] = useState<Format>("single");
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [entrants, setEntrants] = useState("");
  const [error, setError] = useState<string | null>(null);
  const names = entrants.split("\n").map((s) => s.trim()).filter(Boolean);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => { setSettings((s) => ({ ...s, [k]: v })); setError(null); };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const problem = validate(name, names, format, settings);
    if (problem) return setError(problem);
    const t: Tournament = {
      id: newId(), name: name.trim(), game: game.trim(), format, settings,
      participants: toParticipants(names), results: {}, leagueResults: [], swiss: { rounds: [], byes: [] },
      createdAt: new Date().toISOString(),
    };
    saveTournament(t);
    router.push(`/tournaments/${t.id}`);
  }

  return (
    <form onSubmit={submit} noValidate className="mt-8 grid gap-10">
      <section aria-labelledby={`${ids}-basics`} className="grid gap-4 sm:grid-cols-2">
        <h2 id={`${ids}-basics`} className="display col-span-full text-2xl font-black">Basics</h2>
        <label className="grid gap-2"><span className={label}>Tournament name</span>
          <input className={field} value={name} onChange={(e) => { setName(e.target.value); setError(null); }} placeholder="e.g. Friday Night Valorant Cup" />
        </label>
        <label className="grid gap-2"><span className={label}>Sport or game</span>
          <input className={field} value={game} onChange={(e) => setGame(e.target.value)} placeholder="e.g. Valorant, Football, Chess" />
        </label>
      </section>

      <fieldset className="grid gap-4">
        <legend className="display mb-4 text-2xl font-black">Format</legend>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FORMATS.map((f) => (
            <label key={f.id} className={`relative grid cursor-pointer gap-1 rounded-lg border p-4 transition-colors ${format === f.id ? "border-signal bg-surface-2" : "border-line bg-surface hover:border-line-strong"}`}>
              <input type="radio" name="format" value={f.id} checked={format === f.id} onChange={() => { setFormat(f.id); setError(null); }} className="sr-only" />
              <span className="font-semibold">{f.name}</span>
              <span className="text-sm text-ink-2">{f.blurb}</span>
              <span className="mt-1 text-xs text-ink-3">Good for: {f.good}</span>
              {format === f.id && <span aria-hidden className="absolute right-3 top-3 size-2.5 rounded-full bg-signal" />}
            </label>
          ))}
        </div>

        <div className="mt-2 grid gap-4 rounded-lg border border-line bg-surface p-4 sm:grid-cols-3">
          {(format === "single" || format === "double" || format === "groups") && (
            <label className="grid gap-2"><span className={label}>Match length</span>
              <select className={field} value={settings.bestOf} onChange={(e) => set("bestOf", Number(e.target.value))}>
                <option value={1}>Single game</option><option value={3}>Best of 3</option><option value={5}>Best of 5</option><option value={7}>Best of 7</option>
              </select>
            </label>
          )}
          {format === "double" && (
            <label className="flex items-center gap-3 sm:mt-7"><input type="checkbox" checked={settings.grandFinalReset} onChange={(e) => set("grandFinalReset", e.target.checked)} className="size-5 accent-[var(--signal)]" />
              <span className="text-sm">Grand final reset if the losers-bracket side wins</span>
            </label>
          )}
          {format === "groups" && (<>
            <label className="grid gap-2"><span className={label}>Groups</span>
              <select className={field} value={settings.groupCount} onChange={(e) => set("groupCount", Number(e.target.value))}>
                {[2, 4, 6, 8].map((n) => <option key={n} value={n}>{n} groups</option>)}
              </select>
            </label>
            <label className="grid gap-2"><span className={label}>Through per group</span>
              <select className={field} value={settings.qualifyPerGroup} onChange={(e) => set("qualifyPerGroup", Number(e.target.value) as 1 | 2)}>
                <option value={1}>Top 1</option><option value={2}>Top 2</option>
              </select>
            </label>
          </>)}
          {format === "roundRobin" && (
            <label className="flex items-center gap-3"><input type="checkbox" checked={settings.pointsForDraw} onChange={(e) => set("pointsForDraw", e.target.checked)} className="size-5 accent-[var(--signal)]" />
              <span className="text-sm">Allow draws (3 points for a win, 1 for a draw)</span>
            </label>
          )}
          {format === "swiss" && (
            <label className="grid gap-2"><span className={label}>Rounds</span>
              <input type="number" min={1} max={20} className={field} value={settings.swissRounds} onChange={(e) => set("swissRounds", Number(e.target.value))} />
              {names.length >= 2 && <span className="text-xs text-ink-3">Recommended for {names.length}: {recommendedSwissRounds(names.length)}</span>}
            </label>
          )}
        </div>
      </fieldset>

      <section aria-labelledby={`${ids}-entrants`} className="grid gap-3">
        <h2 id={`${ids}-entrants`} className="display text-2xl font-black">Teams or players</h2>
        <label className="grid gap-2">
          <span className="text-sm text-ink-2">One per line, strongest first if you want seeding.</span>
          <textarea rows={8} className="rounded-md border border-line-strong bg-surface-2 px-3 py-2 text-base leading-7 text-ink outline-none focus:border-signal" value={entrants} onChange={(e) => { setEntrants(e.target.value); setError(null); }} aria-label="Teams or players, one per line" />
        </label>
        <p className="tabular text-sm text-ink-3">{names.length} entrant{names.length === 1 ? "" : "s"}</p>
      </section>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="chip h-12 bg-signal px-8 font-bold text-[#14162b] hover:brightness-95">Create tournament</button>
        <p aria-live="polite" className="text-sm font-semibold text-attention">{error}</p>
      </div>
    </form>
  );
}
