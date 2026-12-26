"use client";

import { useEffect, useId, useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { recommendedSwissRounds, SPORTS, sportById, type SportProfile } from "@hostmymatch/competition-engine";
import { DEFAULT_SETTINGS, FORMATS, newId, saveTournament, toParticipants, type Format, type Settings, type Tournament } from "@/lib/tournaments";
import { sportIcon } from "@/lib/sport-icons";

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

const TIE_BREAK_NAMES: Record<string, string> = {
  scoreDifference: "difference", scoreFor: "scored", headToHeadPoints: "head-to-head", headToHeadScoreDifference: "head-to-head difference",
};

/** The rules card: what this sport's profile will do, in plain words. */
function rulesFor(s: SportProfile): string[] {
  const unit = s.entry.kind === "outcome" ? "Result" : s.entry.unit;
  const lines = [
    s.entry.kind === "outcome" ? "Enter each game as a win, draw or loss." : `Scores are entered as ${unit.toLowerCase()}.`,
    `${s.terms.table}: win ${s.points.win}${s.allowsDraw ? `, draw ${s.points.draw}` : ""}, loss ${s.points.loss}.`,
    `Ties on points split by ${s.tieBreakers.slice(1).map((t) => TIE_BREAK_NAMES[t] ?? t).join(", then ")}.`,
    s.decider.kind === "shootout" ? `A level knockout ${s.terms.match.toLowerCase()} goes to a ${s.decider.label.toLowerCase()}.` : `A ${s.terms.match.toLowerCase()} cannot end level.`,
  ];
  return [...lines, ...(s.gaps ?? [])];
}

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
    const s = SPORTS.find((x) => x.id === wanted);
    if (!s) return;
    const frame = requestAnimationFrame(() => pickSport(s));
    return () => cancelAnimationFrame(frame);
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

  const showBestOf = (format === "single" || format === "double" || format === "groups") && sport.bestOf.length > 1;

  return (
    <form onSubmit={submit} noValidate className="mt-8 grid gap-12">
      {/* ---------- sport ---------- */}
      <fieldset>
        <legend className="headline mb-5 mt-10 text-4xl">Sport</legend>
        <div className="grid grid-cols-4 gap-2 lg:grid-cols-8">
          {SPORTS.map((s) => {
            const Icon = sportIcon(s.id);
            const on = s.id === sportId;
            return (
              <label key={s.id} className={`relative flex cursor-pointer flex-col items-center gap-2 rounded-lg border px-2 py-4 text-center text-sm font-semibold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-volt ${on ? "border-volt bg-volt text-night" : "border-line bg-surface text-chalk hover:border-line-strong"}`}>
                <input type="radio" name="sport" value={s.id} checked={on} onChange={() => pickSport(s)} className="sr-only" />
                <Icon size={28} strokeWidth={on ? 2.4 : 1.8} aria-hidden />
                <span className="headline text-lg leading-none">{s.name}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* ---------- basics ---------- */}
      <section aria-labelledby={`${ids}-basics`} className="grid gap-4 sm:grid-cols-2">
        <h2 id={`${ids}-basics`} className="headline col-span-full text-4xl">Basics</h2>
        <label className="grid gap-2"><span className={label}>Tournament name</span>
          <input className={field} value={name} onChange={(e) => { setName(e.target.value); setError(null); }} placeholder={`e.g. Sunday ${sport.id === "other" ? "League" : sport.name} Cup`} />
        </label>
        {(sport.id === "other" || sport.id === "esports") && (
          <label className="grid gap-2"><span className={label}>{sport.id === "esports" ? "Game title" : "Sport or game"}</span>
            <input className={field} value={game} onChange={(e) => setGame(e.target.value)} placeholder={sport.id === "esports" ? "e.g. Valorant, EA SPORTS FC, BGMI" : "e.g. Kho kho, Darts, Quiz"} />
          </label>
        )}
      </section>

      {/* ---------- format ---------- */}
      <fieldset className="grid gap-4">
        <legend className="headline mb-5 text-4xl">Format</legend>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FORMATS.map((f) => {
            const recommended = sport.recommendedFormats.includes(f.id);
            return (
              <label key={f.id} className={`relative grid cursor-pointer gap-1 rounded-lg border p-4 pr-9 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-volt ${format === f.id ? "border-volt bg-surface-2" : "border-line bg-surface hover:border-line-strong"}`}>
                <input type="radio" name="format" value={f.id} checked={format === f.id} onChange={() => { setFormat(f.id); setError(null); }} className="sr-only" />
                <span className="flex flex-wrap items-center gap-2 font-semibold">
                  <span>{f.name}</span>
                  {recommended && sport.id !== "other" && <span className="chip bg-terrace px-2 py-0.5 text-[11px] font-bold text-volt">Popular in {sport.name.toLowerCase()}</span>}
                </span>
                <span className="text-sm text-ink-2">{f.blurb}</span>
                <span className="mt-1 text-xs text-ink-3">Good for: {f.good}</span>
                {format === f.id && <Check size={18} aria-hidden className="absolute right-3 top-3 text-volt" />}
              </label>
            );
          })}
        </div>

        <div className="mt-2 grid gap-4 rounded-lg border border-line bg-surface p-4 sm:grid-cols-3">
          {showBestOf && (
            <label className="grid gap-2"><span className={label}>Match length</span>
              <select className={field} value={settings.bestOf} onChange={(e) => set("bestOf", Number(e.target.value))}>
                {sport.bestOf.map((n) => (
                  <option key={n} value={n}>{n === 1 ? (sport.entry.kind === "series" ? `One ${sport.entry.unit.toLowerCase().replace(/s$/, "")}` : "Single game") : `Best of ${n}${sport.entry.kind === "series" ? ` ${sport.entry.unit.toLowerCase()}` : ""}`}</option>
                ))}
              </select>
            </label>
          )}
          {format === "double" && (
            <label className="flex items-center gap-3 sm:mt-7"><input type="checkbox" checked={settings.grandFinalReset} onChange={(e) => set("grandFinalReset", e.target.checked)} className="size-5 accent-[var(--volt)]" />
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
            <label className="flex items-center gap-3"><input type="checkbox" checked={settings.pointsForDraw} onChange={(e) => set("pointsForDraw", e.target.checked)} className="size-5 accent-[var(--volt)]" />
              <span className="text-sm">Allow draws (3 points for a win, 1 for a draw)</span>
            </label>
          )}
          {format === "swiss" && (
            <label className="grid gap-2"><span className={label}>Rounds</span>
              <input type="number" min={1} max={20} className={field} value={settings.swissRounds} onChange={(e) => set("swissRounds", Number(e.target.value))} />
              {names.length >= 2 && <span className="text-xs text-ink-3">Recommended for {names.length}: {recommendedSwissRounds(names.length)}</span>}
            </label>
          )}
          {!showBestOf && format !== "double" && format !== "groups" && format !== "swiss" && !(format === "roundRobin" && sport.id === "other") && (
            <p className="text-sm text-ink-3 sm:col-span-3">No extra settings for this format.</p>
          )}
        </div>
      </fieldset>

      {/* ---------- rules card ---------- */}
      {sport.id !== "other" && (
        <section aria-labelledby={`${ids}-rules`} className="relative overflow-hidden rounded-xl border border-line bg-steel p-5">
          <div aria-hidden className="absolute -right-10 top-0 h-full w-24 bg-blue/70" style={{ transform: "skewX(-12deg)" }} />
          <h2 id={`${ids}-rules`} className="display relative text-2xl">{sport.name} rules we apply</h2>
          <ul className="relative mt-3 grid gap-1.5 pr-16 text-sm text-mist">
            {rulesFor(sport).map((r) => <li key={r} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-volt" aria-hidden />{r}</li>)}
          </ul>
        </section>
      )}

      {/* ---------- entrants ---------- */}
      <section aria-labelledby={`${ids}-entrants`} className="grid gap-3">
        <h2 id={`${ids}-entrants`} className="headline text-4xl">Teams or players</h2>
        <label className="grid gap-2">
          <span className="text-sm text-ink-2">One per line, strongest first if you want seeding.</span>
          <textarea rows={8} className="rounded-md border border-line-strong bg-surface-2 px-3 py-2 text-base leading-7 text-ink outline-none focus:border-signal" value={entrants} onChange={(e) => { setEntrants(e.target.value); setError(null); }} aria-label="Teams or players, one per line" />
        </label>
        <p className="tabular text-sm text-ink-3">{names.length} entrant{names.length === 1 ? "" : "s"}</p>
      </section>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="chip h-12 bg-volt px-8 font-bold text-night hover:brightness-95">Create tournament</button>
        <p aria-live="polite" className="text-sm font-semibold text-attention">{error}</p>
      </div>
    </form>
  );
}
