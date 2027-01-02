"use client";

import { useCallback, useEffect, useId, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { recommendedSwissRounds, sportById, type SportProfile } from "@hostmymatch/competition-engine";
import { DEFAULT_SETTINGS, FORMATS, newId, saveTournament, toParticipants, type Format, type Settings, type Tournament } from "@/lib/tournaments";
import { rulesFor, SPORTS_BY_FOCUS } from "@/lib/sport-info";
import { FormatGlyph } from "@/components/format-glyph";
import { NumberField } from "@/components/number-field";
import { SportIcon } from "@/lib/sport-icons";

const field = "field";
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

const never = () => () => {};

export function CreateTournament() {
  const router = useRouter();
  const ids = useId();
  const [sportId, setSportId] = useState("other");
  const [name, setName] = useState("");
  const [game, setGame] = useState("");
  const [format, setFormat] = useState<Format>("single");
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [entrants, setEntrants] = useState("");
  const [error, setError] = useState<string | null>(null);
  const sport = sportById(sportId);
  const names = entrants.split("\n").map((s) => s.trim()).filter(Boolean);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => { setSettings((s) => ({ ...s, [k]: v })); setError(null); };

  function pickSport(s: SportProfile) {
    setSportId(s.id);
    setFormat(s.recommendedFormats[0]!);
    setSettings((x) => ({ ...x, bestOf: s.defaultBestOf, pointsForDraw: s.allowsDraw }));
    setError(null);
  }

  // A sport can arrive from a link (/tournaments/new?sport=cricket); unknown values are ignored.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("sport");
    const s = SPORTS_BY_FOCUS.find((x) => x.id === wanted);
    if (!s) return;
    const frame = requestAnimationFrame(() => pickSport(s));
    return () => cancelAnimationFrame(frame);
  }, []);

  // On a slow phone people can start filling the form in before this code has loaded. Take over what
  // is already there, and keep the button off until then, so nothing they typed is lost.
  const ready = useSyncExternalStore(never, () => true, () => false);
  const adopt = useCallback((form: HTMLFormElement | null) => {
    if (!form) return;
    const early = new FormData(form);
    const text = (k: string) => String(early.get(k) ?? "");
    const s = SPORTS_BY_FOCUS.find((x) => x.id === text("sport"));
    if (s && s.id !== "other") pickSport(s);
    const f = FORMATS.find((x) => x.id === text("format"));
    if (f && f.id !== "single") setFormat(f.id);
    const length = Number(text("bestOf"));
    if (length !== DEFAULT_SETTINGS.bestOf && (s ?? sportById("other")).bestOf.includes(length)) setSettings((x) => ({ ...x, bestOf: length }));
    if (text("name")) setName(text("name"));
    if (text("game")) setGame(text("game"));
    if (text("entrants")) setEntrants(text("entrants").replace(/\r\n/g, "\n"));
  }, []);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const problem = validate(name, names, format, settings);
    if (problem) return setError(problem);
    const t: Tournament = {
      id: newId(), name: name.trim(), game: sport.id === "other" || sport.id === "esports" ? game.trim() : sport.name, sport: sport.id, format, settings,
      participants: toParticipants(names), results: {}, leagueResults: [], swiss: { rounds: [], byes: [] },
      createdAt: new Date().toISOString(),
    };
    saveTournament(t);
    router.push(`/tournaments/${t.id}`);
  }

  const showBestOf = (format === "single" || format === "double" || format === "groups" || (format === "roundRobin" && !sport.bestOf.includes(1))) && sport.bestOf.length > 1;

  return (
    <form ref={adopt} onSubmit={submit} noValidate className="mt-8 grid gap-12">
      {/* ---------- sport ---------- */}
      <fieldset>
        <legend className="headline mb-5 mt-10 text-3xl">Sport</legend>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-7">
          {SPORTS_BY_FOCUS.map((s) => {
            const on = s.id === sportId;
            return (
              <label key={s.id} className={`relative flex cursor-pointer flex-col items-center press gap-2 rounded-card border px-2 py-4 text-center text-sm font-semibold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent-text ${on ? "border-accent-text bg-accent text-accent-ink" : "border-line bg-surface text-ink hover:border-line-strong"}`}>
                <input type="radio" name="sport" value={s.id} checked={on} onChange={() => pickSport(s)} className="sr-only" />
                <SportIcon sport={s.id} size={30} />
                <span className="text-sm font-semibold leading-tight">{s.name}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* ---------- basics ---------- */}
      <section aria-labelledby={`${ids}-basics`} className="grid gap-4 sm:grid-cols-2">
        <h2 id={`${ids}-basics`} className="headline col-span-full text-3xl">Basics</h2>
        <label className="grid gap-2"><span className={label}>Tournament name</span>
          <input name="name" className={field} value={name} onChange={(e) => { setName(e.target.value); setError(null); }} placeholder={`e.g. Sunday ${sport.id === "other" ? "League" : sport.name} Cup`} />
        </label>
        {(sport.id === "other" || sport.id === "esports") && (
          <label className="grid gap-2"><span className={label}>{sport.id === "esports" ? "Game title" : "Sport or game"}</span>
            <input name="game" className={field} value={game} onChange={(e) => setGame(e.target.value)} placeholder={sport.id === "esports" ? "e.g. Valorant, EA SPORTS FC, BGMI" : "e.g. Kho kho, Darts, Quiz"} />
          </label>
        )}
      </section>

      {/* ---------- format ---------- */}
      <fieldset className="grid gap-4">
        <legend className="headline mb-5 text-3xl">Format</legend>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FORMATS.map((f) => {
            const recommended = sport.recommendedFormats.includes(f.id);
            return (
              <label key={f.id} className={`press relative grid cursor-pointer content-start gap-1 rounded-card border p-5 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent-text ${format === f.id ? "border-accent-text bg-surface-2" : "border-line bg-surface hover:border-line-strong"}`}>
                <input type="radio" name="format" value={f.id} checked={format === f.id} onChange={() => { setFormat(f.id); setError(null); }} className="sr-only" />
                <FormatGlyph format={f.id} className={`mb-3 h-16 ${format === f.id ? "text-accent-text" : "text-ink-3"}`} />
                <span className="flex flex-wrap items-center gap-2 text-lg font-semibold">
                  <span>{f.name}</span>
                  {recommended && sport.id !== "other" && <span className="chip bg-surface-3 px-2 py-0.5 text-xs font-bold text-accent-text">Suits {sport.name.toLowerCase()}</span>}
                </span>
                <span className="text-sm text-ink-2">{f.blurb}</span>
                <span className="mt-1 text-xs text-ink-3">Good for: {f.good}</span>
                {format === f.id && <span aria-hidden className="absolute right-4 top-4 grid size-7 place-items-center rounded-full bg-accent text-accent-ink"><Check size={16} strokeWidth={3} /></span>}
              </label>
            );
          })}
        </div>

        <div className="mt-2 grid gap-4 rounded-card border border-line bg-surface p-4 sm:grid-cols-3">
          {showBestOf && (
            <label className="grid gap-2"><span className={label}>Match length</span>
              <select name="bestOf" className={field} value={settings.bestOf} onChange={(e) => set("bestOf", Number(e.target.value))}>
                {sport.bestOf.map((n) => (
                  <option key={n} value={n}>{n === 1 ? (sport.entry.kind === "series" ? `One ${sport.entry.unit.toLowerCase().replace(/s$/, "")}` : "Single game") : `Best of ${n}${sport.entry.kind === "series" ? ` ${sport.entry.unit.toLowerCase()}` : ""}`}</option>
                ))}
              </select>
            </label>
          )}
          {format === "double" && (
            <label className="flex items-center gap-3 sm:mt-7"><input type="checkbox" role="switch" checked={settings.grandFinalReset} onChange={(e) => set("grandFinalReset", e.target.checked)} className="switch" />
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
          {format === "roundRobin" && sport.id === "other" && (
            <label className="flex items-center gap-3"><input type="checkbox" role="switch" checked={settings.pointsForDraw} onChange={(e) => set("pointsForDraw", e.target.checked)} className="switch" />
              <span className="text-sm">Allow draws (3 points for a win, 1 for a draw)</span>
            </label>
          )}
          {format === "swiss" && (
            <div className="grid gap-2"><label htmlFor="swiss-rounds" className={label}>Rounds</label>
              <NumberField id="swiss-rounds" min={1} max={20} value={settings.swissRounds} onChange={(v) => set("swissRounds", v)} noun="rounds" />
              {names.length >= 2 && <span className="text-xs text-ink-3">Recommended for {names.length}: {recommendedSwissRounds(names.length)}</span>}
            </div>
          )}
          {!showBestOf && format !== "double" && format !== "groups" && format !== "swiss" && !(format === "roundRobin" && sport.id === "other") && (
            <p className="text-sm text-ink-3 sm:col-span-3">No extra settings for this format.</p>
          )}
        </div>
      </fieldset>

      {/* ---------- rules card ---------- */}
      {sport.id !== "other" && (
        <section aria-labelledby={`${ids}-rules`} className="relative overflow-hidden card p-6">
          <h2 id={`${ids}-rules`} className="display relative text-2xl">{sport.name} rules we apply</h2>
          <ul className="relative mt-3 grid gap-1.5 pr-16 text-sm text-ink-2">
            {[...rulesFor(sport), ...(sport.gaps ?? [])].map((r) => <li key={r} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-accent-text" aria-hidden />{r}</li>)}
          </ul>
        </section>
      )}

      {/* ---------- entrants ---------- */}
      <section aria-labelledby={`${ids}-entrants`} className="grid gap-3">
        <h2 id={`${ids}-entrants`} className="headline text-3xl">Teams or players</h2>
        <label className="grid gap-2">
          <span className="text-sm text-ink-2">One per line, strongest first if you want seeding.</span>
          <textarea name="entrants" rows={6} className="field py-3 leading-7" value={entrants} onChange={(e) => { setEntrants(e.target.value); setError(null); }} aria-label="Teams or players, one per line" />
        </label>
        {names.length > 0 && (
          <ol aria-label="Entrants so far" className="flex flex-wrap gap-2">
            {names.slice(0, 32).map((n, i) => <li key={`${i}-${n}`} className="anim-advance flex min-h-9 items-center gap-2 rounded-full bg-surface-2 pl-1.5 pr-3.5 text-sm font-semibold"><span className="tabular grid size-6 place-items-center rounded-full bg-field text-xs text-field-ink">{i + 1}</span>{n}</li>)}
          </ol>
        )}
        <p className="tabular text-sm text-ink-3">{names.length} entrant{names.length === 1 ? "" : "s"}</p>
      </section>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={!ready} className="btn btn-lg btn-accent">Create tournament</button>
        <p aria-live="polite" className="text-sm font-semibold text-danger">{error}</p>
      </div>
    </form>
  );
}
