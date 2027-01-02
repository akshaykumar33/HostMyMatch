"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { winningSide, type KnockoutMatch, type MatchResult, type Participant } from "@hostmymatch/competition-engine";
import { useDragControls } from "motion/react";
import * as m from "motion/react-m";
import { FieldArt } from "@/components/field-art";
import { Flip } from "@/components/flip";
import { ScoreField } from "@/components/score-field";
import { SideTag } from "@/components/side-tag";
import { surfaceForFamily } from "@/lib/themes";
import { Bracket } from "@/components/bracket";
import { StatusChip, statusOf } from "@/components/status-chip";
import { ExampleChip } from "@/components/example-chip";
import { isExample } from "@/lib/examples";
import { TeamBadge } from "@/components/team-badge";
import { FORMATS, champion, checkSeries, derive, leagueLength, progress, type Tournament, sportOf } from "@/lib/tournaments";

type Target =
  | { kind: "ko"; id: string; home: Participant; away: Participant; existing: MatchResult | null }
  | { kind: "league"; home: Participant; away: Participant; existing: MatchResult | null }
  | { kind: "swiss"; id: string; home: Participant; away: Participant; existing: MatchResult | null };
/** Absent when the person looking may not report results. */
type Report = ((x: Target) => void) | undefined;

const TABS = ["Overview", "Bracket", "Matches", "Participants"] as const;
type Tab = (typeof TABS)[number];

/** Saves one result (null takes it back). Resolves to what went wrong, in words for the person, or null. */
export type SaveResult = (key: string, result: MatchResult | null, reason?: string) => Promise<string | null>;

/** One tournament, wherever it is kept. Without `save` it can be read but not changed. */
export function TournamentScreen({ t, save, reasons = false, trail, history, after }: {
  t: Tournament; save?: SaveResult;
  /** Corrections must say why, because the old result stays on record. */
  reasons?: boolean;
  /** Where this tournament sits; the Play list when left out. */
  trail?: ReactNode;
  /** Shown under the overview. */
  history?: ReactNode;
  /** Shown under the entrants. */
  after?: ReactNode;
}) {
  const [tab, setTab] = useState<Tab>("Overview");
  const [target, setTarget] = useState<Target | null>(null);
  const report: Report = save ? setTarget : undefined;

  const surface = surfaceForFamily(sportOf(t).family);
  const d = derive(t);
  const p = progress(t);
  const champ = champion(t);
  const format = FORMATS.find((f) => f.id === t.format)!;
  const tabLabel = (x: Tab) => (x === "Bracket" ? (t.format === "roundRobin" || t.format === "swiss" ? "Standings" : "Bracket") : x);
  const pct = p.total ? Math.round((p.played / p.total) * 100) : 0;

  function onTabKey(e: React.KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = TABS[(TABS.indexOf(tab) + step + TABS.length) % TABS.length]!;
    setTab(next);
    document.getElementById(`tab-${next}`)?.focus();
  }

  return (
    <div>
      <header className="relative isolate overflow-hidden bg-field text-field-ink">
        <div className={`${surface ? "surface-art" : "field-fade art-page"} absolute inset-0 -z-10`}>
          <FieldArt {...(surface ? { theme: surface } : {})} className={`${surface ? "sm:w-[min(46rem,75%)]" : "field-tilt sm:w-[24rem]"} absolute right-[-45%] top-1/2 w-[150%] -translate-y-1/2 sm:right-[2%]`} />
        </div>
        <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            {trail ?? <Link href="/tournaments" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">Tournaments</Link>}
            <span className="chip inline-flex bg-surface p-1"><StatusChip status={statusOf(p.played, p.total)} /></span>
            {isExample(t) && <ExampleChip />}
          </div>
          <h1 className="headline mt-4 max-w-[20ch] text-4xl sm:text-5xl">{t.name}</h1>
          <p className="mt-3">
            {t.game || "Any sport or game"}, {format.name}{t.settings.bestOf > 1 && t.format !== "swiss" && (t.format !== "roundRobin" || leagueLength(t) > 1) ? `, best of ${t.settings.bestOf}` : ""}, {t.participants.length} entrants
          </p>
          <p className="mt-5 flex items-baseline gap-2"><span className="score text-4xl"><Flip value={p.played} /></span> <span>of {p.total} matches played</span></p>
          <div aria-hidden className="mt-3 h-1.5 w-56 max-w-full overflow-hidden rounded-full bg-field-ink/25">
            <div className="h-full origin-left rounded-full bg-field-ink transition-transform duration-500 ease-[var(--ease-out-firm)]" style={{ transform: `scaleX(${pct / 100})` }} />
          </div>
          <div role="tablist" aria-label="Tournament sections" onKeyDown={onTabKey} className="-mx-4 mt-7 flex gap-1 overflow-x-auto px-4 pb-4 sm:-mx-1 sm:px-1">
            {TABS.map((x) => (
              <button key={x} id={`tab-${x}`} role="tab" aria-selected={tab === x} aria-controls="tab-panel" tabIndex={tab === x ? 0 : -1} onClick={() => setTab(x)}
                className={`relative min-h-11 whitespace-nowrap px-4 text-[15px] font-semibold transition-colors ${tab === x ? "text-field" : ""}`}>
                {tab === x && <m.span layoutId="section-pill" aria-hidden className="absolute inset-0 rounded-full bg-field-ink" />}
                <span className="relative">{tabLabel(x)}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      <div role="tabpanel" id="tab-panel" aria-labelledby={`tab-${tab}`} className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {tab === "Overview" && <Overview t={t} champ={champ} onReport={report} onOpen={setTab} />}
        {tab === "Overview" && history}
        {tab === "Bracket" && <FormatView t={t} d={d} onReport={report} />}
        {tab === "Matches" && <MatchList t={t} onReport={report} />}
        {tab === "Participants" && <Participants t={t} after={after} />}
      </div>

      {target && save && <ReportDialog t={t} target={target} save={save} reasons={reasons} onClose={() => setTarget(null)} />}
    </div>
  );
}

// ---------- matches to play, across formats ----------

function openMatches(t: Tournament): { label: string; target: Target }[] {
  const d = derive(t);
  const out: { label: string; target: Target }[] = [];
  const ko = (m: KnockoutMatch, label: string) => {
    if (m.status === "ready" && m.home && m.away) out.push({ label, target: { kind: "ko", id: m.id, home: m.home, away: m.away, existing: null } });
  };
  if (d.kind === "single") d.state.rounds.flat().forEach((m) => ko(m, `Round ${m.round}`));
  if (d.kind === "double") {
    d.state.winners.flat().forEach((m) => ko(m, `Winners round ${m.round}`));
    d.state.losers.flat().forEach((m) => ko(m, `Losers round ${m.round}`));
    d.state.grandFinal.forEach((m) => ko(m, m.id === "GF2" ? "Grand final reset" : "Grand final"));
  }
  const leagueOpen = (fixtures: { home: Participant; away: Participant; round: number }[], prefix: string) => {
    for (const f of fixtures) {
      const played = t.leagueResults.some((r) => (r.home === f.home.id && r.away === f.away.id) || (r.home === f.away.id && r.away === f.home.id));
      if (!played) out.push({ label: `${prefix}round ${f.round}`, target: { kind: "league", home: f.home, away: f.away, existing: null } });
    }
  };
  if (d.kind === "roundRobin") leagueOpen(d.fixtures, "");
  if (d.kind === "groups") {
    d.groups.forEach((g) => leagueOpen(g.fixtures, `${g.name}, `));
    d.knockout?.rounds.flat().forEach((m) => ko(m, `Knockout round ${m.round}`));
  }
  if (d.kind === "swiss" && d.next) {
    for (const pr of d.next) {
      if (!pr.away) continue;
      const done = d.current.some((r) => r.home === pr.home.id && r.away === pr.away!.id);
      if (!done) out.push({ label: `Swiss round ${t.swiss.rounds.length + 1}`, target: { kind: "swiss", id: `S${pr.round}:${pr.home.id}:${pr.away.id}`, home: pr.home, away: pr.away, existing: null } });
    }
  }
  return out;
}

function Overview({ t, champ, onReport, onOpen }: { t: Tournament; champ: Participant | null; onReport: Report; onOpen: (x: Tab) => void }) {
  const [next, ...rest] = openMatches(t);
  const view = t.format === "roundRobin" || t.format === "swiss" ? "standings" : "bracket";
  return (
    <div className="grid gap-10">
      {champ && <ChampionMoment team={champ} />}
      <section aria-labelledby="up-next">
        <h2 id="up-next" className="headline text-3xl">Up next</h2>
        {next ? <NextMatch t={t} label={next.label} target={next.target} onReport={onReport} />
          : <p className="mt-3 text-ink-2">{champ ? "Every match is played." : "Nothing to play right now."}</p>}
        {rest.length > 0 && (
          <ul className="card mt-4 divide-y divide-line overflow-hidden">
            {rest.slice(0, 6).map((m) => <MatchRow key={`${m.label}-${m.target.home.id}-${m.target.away.id}`} label={m.label} target={m.target} onReport={onReport} />)}
          </ul>
        )}
      </section>
      <div className="flex flex-wrap gap-3">
        {rest.length > 6 && <button onClick={() => onOpen("Matches")} className="btn btn-quiet">See all {rest.length + 1} matches to play</button>}
        <button onClick={() => onOpen("Bracket")} className="btn btn-quiet">Open the {view}</button>
      </div>
    </div>
  );
}

/** The match that needs an official now, sized to be found from across the hall. */
function NextMatch({ t, label, target, onReport }: { t: Tournament; label: string; target: Target; onReport: Report }) {
  const sides = sportOf(t).sides;
  const name = (p: Participant, i: 0 | 1) => (
    <div className={`min-w-0 ${i ? "md:text-right" : ""}`}>
      {sides && <span className="text-ink-2"><SideTag side={sides[i]} /></span>}
      <p className="headline truncate pr-1 text-3xl !leading-tight sm:text-5xl">{p.name}</p>
    </div>
  );
  return (
    <div className="card mt-4 grid gap-5 p-5 sm:p-7">
      <p className="text-sm font-semibold text-upcoming">{label}</p>
      <div className="grid items-end gap-2 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:gap-6">
        {name(target.home, 0)}<span className="text-ink-3 md:pb-3">v</span>{name(target.away, 1)}
      </div>
      {onReport && <button onClick={() => onReport(target)} className="btn btn-lg btn-accent sm:justify-self-start" aria-label={`Report ${target.home.name} versus ${target.away.name}`}>Enter the result</button>}
    </div>
  );
}

/** The one big moment: the title is decided. */
function ChampionMoment({ team }: { team: Participant }) {
  return (
    <m.section aria-label="Champion" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className="slab relative isolate overflow-hidden bg-field px-6 py-12 text-field-ink sm:px-10 sm:py-16">
      <div className="field-fade absolute inset-0 -z-10"><FieldArt className="field-tilt absolute -right-[12%] top-1/2 w-[min(50rem,110%)] -translate-y-1/2" /></div>
      <p className="text-lg font-semibold">Champion</p>
      <m.p initial={{ y: 48, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 210, damping: 20, delay: 0.16 }}
        className="headline mt-2 text-5xl sm:text-7xl">{team.name}</m.p>
    </m.section>
  );
}

function MatchRow({ label, target, onReport }: { label: string; target: Target; onReport: Report }) {
  return (
    <li className="flex flex-wrap items-center gap-3 px-4 py-3">
      <span className="w-full text-xs font-semibold text-upcoming sm:w-40">{label}</span>
      <span className="flex min-w-0 flex-1 items-center gap-2"><TeamBadge team={target.home} /><span className="truncate font-medium">{target.home.name}</span></span>
      <span className="text-ink-3">v</span>
      <span className="flex min-w-0 flex-1 items-center gap-2"><TeamBadge team={target.away} /><span className="truncate font-medium">{target.away.name}</span></span>
      {onReport && <button onClick={() => onReport(target)} className="btn btn-quiet w-full text-sm sm:w-auto" aria-label={`Report ${target.home.name} versus ${target.away.name}`}>
        Report
      </button>}
    </li>
  );
}

function MatchList({ t, onReport }: { t: Tournament; onReport: Report }) {
  const open = openMatches(t);
  return (
    <section aria-labelledby="all-open">
      <h2 id="all-open" className="headline mb-3 text-3xl">Matches to play</h2>
      {open.length === 0 ? <p className="mt-3 text-ink-2">Nothing waiting for a result.</p> : (
        <ul className="mt-4 divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
          {open.map((m, i) => <MatchRow key={i} label={m.label} target={m.target} onReport={onReport} />)}
        </ul>
      )}
    </section>
  );
}

// ---------- format views ----------

function FormatView({ t, d, onReport }: { t: Tournament; d: ReturnType<typeof derive>; onReport: Report }) {
  const koSelect = onReport && ((m: KnockoutMatch) => {
    if (m.home && m.away && (m.status === "ready" || m.status === "complete")) onReport({ kind: "ko", id: m.id, home: m.home, away: m.away, existing: m.result });
  });
  switch (d.kind) {
    case "single":
      return <Bracket state={d.state} {...(koSelect ? { onSelect: koSelect } : {})} />;
    case "double":
      return (
        <div className="grid gap-10">
          <section aria-label="Winners bracket"><h2 className="headline mb-3 text-3xl">Winners bracket</h2>
            <Bracket state={{ rounds: d.state.winners, champion: null }} {...(koSelect ? { onSelect: koSelect } : {})} showChampion={false} roundLabel={(r) => `Winners round ${r}`} /></section>
          {d.state.losers.length > 0 && (
            <section aria-label="Losers bracket"><h2 className="headline mb-3 text-3xl">Losers bracket</h2>
              <Bracket state={{ rounds: d.state.losers, champion: null }} {...(koSelect ? { onSelect: koSelect } : {})} showChampion={false} connectors={false} still roundLabel={(r) => `Losers round ${r}`} /></section>
          )}
          <section aria-label="Grand final"><h2 className="headline mb-3 text-3xl">Grand final</h2>
            <Bracket state={{ rounds: d.state.grandFinal.map((m) => [m]), champion: d.state.champion }} {...(koSelect ? { onSelect: koSelect } : {})} connectors={false} still roundLabel={(r) => (r === 1 ? "Grand final" : "Reset")} /></section>
        </div>
      );
    case "roundRobin":
      return <League t={t} table={d.table} fixtures={d.fixtures} onReport={onReport} />;
    case "groups":
      return (
        <div className="grid gap-10">
          <div className="grid gap-8 xl:grid-cols-2">
            {d.groups.map((g) => (
              <section key={g.name} aria-label={g.name}><h2 className="headline mb-3 text-3xl">{g.name}</h2>
                <League t={t} table={g.table} fixtures={g.fixtures} onReport={onReport} compact qualify={t.settings.qualifyPerGroup} /></section>
            ))}
          </div>
          <section aria-label="Knockout stage"><h2 className="headline mb-3 text-3xl">Knockout stage</h2>
            {d.knockout ? <Bracket state={d.knockout} {...(koSelect ? { onSelect: koSelect } : {})} /> : <p className="text-ink-2">The bracket is drawn when every group match is played.</p>}
          </section>
        </div>
      );
    case "swiss":
      return <Swiss t={t} d={d} onReport={onReport} />;
  }
}

type Row = { participant: Participant; played?: number; won?: number; drawn?: number; lost?: number; scoreDifference?: number; points: number; position: number };

function Table({ rows, qualify = 0, extra }: { rows: Row[]; qualify?: number; extra?: (r: Row) => React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-card border border-line bg-surface">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-surface-2 text-ink-3">
          <tr><th scope="col" className="w-10 px-3 py-2 font-medium">#</th><th scope="col" className="py-2 font-medium">Team</th>
            <th scope="col" className="hidden px-2 py-2 text-right font-medium sm:table-cell"><abbr title="Played" className="no-underline">P</abbr></th>
            <th scope="col" className="hidden px-2 py-2 text-right font-medium sm:table-cell"><abbr title="Won, drawn, lost" className="no-underline">W-D-L</abbr></th>
            <th scope="col" className="hidden px-2 py-2 text-right font-medium sm:table-cell">{extra ? "Buchholz" : "+/-"}</th>
            <th scope="col" className="px-3 py-2 text-right font-medium">Pts</th></tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.participant.id} className="border-t border-line">
              <td className="relative px-3 py-2.5">
                {r.position <= qualify && <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-win" />}
                <span className="tabular font-semibold">{r.position}</span>
              </td>
              <th scope="row" className="py-2.5 font-normal"><span className="flex items-center gap-2"><TeamBadge team={r.participant} /><span className="font-medium">{r.participant.name}</span></span></th>
              <td className="tabular hidden px-2 text-right text-ink-2 sm:table-cell">{r.played ?? ""}</td>
              <td className="tabular hidden px-2 text-right text-ink-2 sm:table-cell">{r.won !== undefined ? `${r.won}-${r.drawn}-${r.lost}` : ""}</td>
              <td className="tabular hidden px-2 text-right text-ink-2 sm:table-cell">{extra ? extra(r) : r.scoreDifference !== undefined ? (r.scoreDifference > 0 ? `+${r.scoreDifference}` : r.scoreDifference) : ""}</td>
              <td className="tabular px-3 text-right text-base font-bold">{r.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function League({ t, table, fixtures, onReport, compact = false, qualify = 0 }: {
  t: Tournament; table: Row[]; fixtures: { home: Participant; away: Participant; round: number }[]; onReport: Report; compact?: boolean; qualify?: number;
}) {
  const resultFor = (h: string, a: string) => t.leagueResults.find((r) => (r.home === h && r.away === a) || (r.home === a && r.away === h));
  const rounds = [...new Set(fixtures.map((f) => f.round))];
  return (
    <div className={compact ? "grid gap-4" : "grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"}>
      <Table rows={table} qualify={qualify} />
      <div className="grid gap-4">
        {rounds.map((r) => (
          <div key={r}>
            <p className="mb-1.5 text-xs font-semibold text-ink-3">Round {r}</p>
            <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
              {fixtures.filter((f) => f.round === r).map((f) => {
                const res = resultFor(f.home.id, f.away.id);
                const flipped = res && res.home !== f.home.id;
                const hs = res ? (flipped ? res.awayScore : res.homeScore) : null;
                const as = res ? (flipped ? res.homeScore : res.awayScore) : null;
                return (
                  <li key={`${f.home.id}-${f.away.id}`}>
                    <button disabled={!onReport} onClick={() => onReport?.({ kind: "league", home: f.home, away: f.away, existing: res ? { home: hs!, away: as! } : null })}
                      className="flex min-h-11 w-full items-center gap-2 px-3 py-2 text-left text-sm enabled:hover:bg-surface-2 disabled:cursor-default"
                      aria-label={res ? `${f.home.name} ${hs}, ${f.away.name} ${as}${onReport ? ". Edit result" : ""}` : onReport ? `Report ${f.home.name} versus ${f.away.name}` : `${f.home.name} versus ${f.away.name}, not played`}>
                      <span className="min-w-0 flex-1 truncate text-right">{f.home.name}</span>
                      <span className={`tabular w-14 text-center font-bold ${res ? "" : "text-upcoming"}`}>{res ? `${hs} - ${as}` : onReport ? "Report" : "v"}</span>
                      <span className="min-w-0 flex-1 truncate">{f.away.name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

const points = (home: number) => (home === 0.5 ? "½ - ½" : `${home} - ${1 - home}`);

function Swiss({ t, d, onReport }: { t: Tournament; d: Extract<ReturnType<typeof derive>, { kind: "swiss" }>; onReport: Report }) {
  const rows = d.table.map((r) => ({ participant: r.participant, points: r.points, position: r.position, buchholz: r.buchholz }));
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div>
        <h2 className="headline mb-3 text-3xl">Standings</h2>
        <Table rows={rows} extra={(r) => (r as Row & { buchholz: number }).buchholz} />
      </div>
      <div className="grid content-start gap-4">
        <h2 className="headline mb-3 text-3xl">{d.finished ? "All rounds played" : `Round ${t.swiss.rounds.length + 1} of ${t.settings.swissRounds}`}</h2>
        {d.next && (
          <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
            {d.next.map((pr) => {
              const res = pr.away ? d.current.find((r) => r.home === pr.home.id && r.away === pr.away!.id) : null;
              return (
                <li key={pr.id} className="flex items-center gap-2 px-3 py-2 text-sm">
                  <span className="min-w-0 flex-1 truncate text-right">{pr.home.name}</span>
                  {pr.away ? (
                    onReport ? (
                      <button onClick={() => onReport({ kind: "swiss", id: `S${pr.round}:${pr.home.id}:${pr.away!.id}`, home: pr.home, away: pr.away!, existing: res ? { home: res.homePoints === 0 ? 0 : 1, away: res.homePoints === 1 ? 0 : 1 } : null })}
                        className={`tabular min-h-11 w-20 text-center font-bold hover:underline ${res ? "" : "text-upcoming"}`}
                        aria-label={res ? `${pr.home.name} ${points(res.homePoints)} ${pr.away.name}. Edit result` : `Report ${pr.home.name} versus ${pr.away.name}`}>{res ? points(res.homePoints) : "Report"}</button>
                    ) : <span className="tabular w-20 text-center font-bold">{res ? points(res.homePoints) : "v"}</span>
                  ) : <span className="w-20 text-center text-ink-3">bye</span>}
                  <span className="min-w-0 flex-1 truncate">{pr.away?.name ?? "Rests, scores 1"}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

function Participants({ t, after }: { t: Tournament; after: ReactNode }) {
  return (
    <section aria-labelledby="entrants">
      <h2 id="entrants" className="headline mb-3 text-3xl">{t.participants.length} entrants</h2>
      <ol className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {t.participants.map((p, i) => (
          <li key={p.id} className="flex items-center gap-3 rounded-card border border-line bg-surface px-4 py-3">
            <span className="tabular w-6 text-sm text-ink-3">{i + 1}</span><TeamBadge team={p} /><span className="font-medium">{p.name}</span>
          </li>
        ))}
      </ol>
      {after}
    </section>
  );
}

// ---------- reporting ----------

type Ending = "played" | `${"retired" | "absent"}-${"home" | "away"}`;

function ReportDialog({ t, target, save, reasons, onClose }: { t: Tournament; target: Target; save: SaveResult; reasons: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const ids = useId();
  const { existing } = target;
  const [home, setHome] = useState(existing ? String(existing.home) : "");
  const [away, setAway] = useState(existing ? String(existing.away) : "");
  const [penHome, setPenHome] = useState(existing?.penalties ? String(existing.penalties.home) : "");
  const [penAway, setPenAway] = useState(existing?.penalties ? String(existing.penalties.away) : "");
  const [ending, setEnding] = useState<Ending>(existing?.retired ? `${existing.walkover ? "absent" : "retired"}-${existing.retired}` : "played");
  const [error, setError] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const key = target.kind === "league" ? `${target.home.id}:${target.away.id}` : target.id;
  const askWhy = reasons && existing !== null;

  const drag = useDragControls();

  useEffect(() => { ref.current?.showModal(); }, []);

  const sport = sportOf(t);
  const sides = sport.sides;
  const series = sport.entry.kind === "series" && t.settings.bestOf > 1;
  const outcome = t.sport !== undefined && sport.entry.kind === "outcome";
  const unit = sport.entry.kind === "outcome" ? "Result" : sport.entry.unit;
  const deciderLabel = !t.sport ? "penalty shoot-out" : sport.decider.kind === "shootout" ? sport.decider.label.toLowerCase() : null;
  const played = ending === "played";
  const outSide = ending.endsWith("home") ? "home" : "away";
  const through = outSide === "home" ? target.away : target.home;
  // A walkover has no score, and neither does a retirement where the result is only who won.
  const scored = played || (ending.startsWith("retired") && !outcome);
  const needsPens = played && target.kind === "ko" && !series && deciderLabel !== null && home !== "" && home === away;

  async function send(result: MatchResult | null) {
    if (askWhy && !reason.trim()) return setError("Say why the result is changing. The old one stays on record.");
    setSaving(true);
    const problem = await save(key, result, askWhy ? reason.trim() : undefined);
    setSaving(false);
    if (problem) setError(sentence(problem));
    else onClose();
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const n = (s: string) => (s.trim() === "" ? NaN : Number(s));
    const r: MatchResult = scored ? { home: n(home), away: n(away) } : { home: 0, away: 0 };
    if (!played) Object.assign(r, { retired: outSide, ...(ending.startsWith("absent") ? { walkover: true } : {}) });
    if ([r.home, r.away].some((v) => !Number.isInteger(v) || v < 0)) return setError("Enter both scores as whole numbers.");
    if (needsPens) {
      r.penalties = { home: n(penHome), away: n(penAway) };
      if ([r.penalties.home, r.penalties.away].some((v) => !Number.isInteger(v) || v < 0)) return setError(`A level knockout match needs a ${deciderLabel} result with a winner.`);
    }
    try { checkSeries(t, r, target.kind === "ko"); if (target.kind === "ko") winningSide(r); } catch (err) { return setError(sentence((err as Error).message)); }
    void send(r);
  }

  const why = askWhy && (
    <label className="grid gap-2"><span className="text-sm font-semibold">Why is it changing?</span>
      <input className="field" value={reason} maxLength={300} onChange={(e) => { setReason(e.target.value); setError(null); }} placeholder="e.g. Scores were swapped" />
    </label>
  );
  const clear = existing && <button type="button" disabled={saving} onClick={() => void send(null)} className="btn btn-danger mr-auto text-sm">Clear result</button>;

  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby={`${ids}-t`} className="sheet m-auto w-[min(32rem,calc(100vw-2rem))] overflow-visible bg-transparent p-0 text-ink backdrop:bg-black/60 max-sm:mb-0 max-sm:w-full max-sm:max-w-none">
      {/* On a phone this is a bottom sheet: drag the handle down to dismiss it. */}
      <m.div drag="y" dragListener={false} dragControls={drag} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0.04, bottom: 0.9 }}
        onDragEnd={(_, info) => { if (info.offset.y > 110 || info.velocity.y > 600) ref.current?.close(); }}
        className="max-h-[92svh] overflow-y-auto rounded-t-3xl border border-line bg-surface p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:rounded-3xl sm:p-7">
        <div aria-hidden onPointerDown={(e) => drag.start(e)} className="-mt-5 grid h-8 touch-none place-items-center sm:hidden"><span className="h-1.5 w-10 rounded-full bg-line-strong" /></div>
        <h2 id={`${ids}-t`} className="headline mb-3 text-3xl">{target.home.name} v {target.away.name}</h2>
        {target.kind === "swiss" ? (
          <div className="mt-5 grid gap-2">
            {why}
            <button disabled={saving} onClick={() => void send({ home: 1, away: 0 })} className="btn btn-lg bg-surface-2 hover:bg-surface-3">{target.home.name} won</button>
            {sport.allowsDraw && <button disabled={saving} onClick={() => void send({ home: 1, away: 1 })} className="btn btn-lg bg-surface-2 hover:bg-surface-3">Draw</button>}
            <button disabled={saving} onClick={() => void send({ home: 0, away: 1 })} className="btn btn-lg bg-surface-2 hover:bg-surface-3">{target.away.name} won</button>
            {clear && <div className="mt-2 flex">{clear}</div>}
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="mt-5 grid gap-4">
            {target.kind === "ko" && (
              <label className="grid gap-2"><span className="text-sm font-semibold">How did it end?</span>
                <select className="field" value={ending} onChange={(e) => { setEnding(e.target.value as Ending); setError(null); }}>
                  <option value="played">Played to the end</option>
                  <option value="retired-home">{target.home.name} retired</option>
                  <option value="retired-away">{target.away.name} retired</option>
                  <option value="absent-home">{target.home.name} did not turn up</option>
                  <option value="absent-away">{target.away.name} did not turn up</option>
                </select>
              </label>
            )}
            {!played && <p className="text-sm text-ink-2"><span className="font-semibold text-ink">{through.name}</span> goes through.{scored && ` Enter the ${series ? `${unit.toLowerCase()} won` : "score"} when play stopped.`}</p>}
            {scored && (<>
            {played && series && target.kind === "ko" && <p className="text-sm text-ink-2">Best of {t.settings.bestOf}: enter {unit.toLowerCase()} won.</p>}
            {target.kind === "league" && leagueLength(t) > 1 && <p className="text-sm text-ink-2">Best of {leagueLength(t)}: enter {unit.toLowerCase()} won.</p>}
            {played && !series && t.settings.bestOf > 1 && target.kind === "ko" && <p className="text-sm text-ink-2">Best of {t.settings.bestOf}: enter games won.</p>}
            {outcome ? (
              <div role="group" aria-label="Result" className="grid auto-cols-fr grid-flow-col gap-2">
                {([[1, 0, `${target.home.name} won`], [1, 1, "Draw"], [0, 1, `${target.away.name} won`]] as const).filter(([h, a]) => h !== a || sport.allowsDraw).map(([h, a, text]) => {
                  const on = home === String(h) && away === String(a);
                  return (
                    <button key={text} type="button" aria-pressed={on} onClick={() => { setHome(String(h)); setAway(String(a)); setError(null); }}
                      className={`btn min-h-16 whitespace-normal !px-2 ${on ? "bg-accent text-accent-ink" : "bg-surface-2 hover:bg-surface-3"} flex-col !gap-1`}>{sides && h !== a && <span><SideTag side={sides[h ? 0 : 1]} /></span>}{text}</button>
                  );
                })}
              </div>
            ) : (<>
            {t.sport && !series && <p className="text-center text-sm font-semibold text-ink-2">{unit}</p>}
            <div className="grid grid-cols-2 gap-4">
              <ScoreField name={target.home.name} side={sides?.[0]} value={home} onChange={(v) => { setHome(v); setError(null); }} autoFocus />
              <ScoreField name={target.away.name} side={sides?.[1]} value={away} onChange={(v) => { setAway(v); setError(null); }} />
            </div>
            </>)}
            </>)}
            {needsPens && (
              <fieldset className="grid grid-cols-2 gap-4">
                <legend className="mb-2 w-full text-center text-sm font-semibold">Level: {deciderLabel}</legend>
                <ScoreField name={target.home.name} value={penHome} onChange={setPenHome} />
                <ScoreField name={target.away.name} value={penAway} onChange={setPenAway} />
              </fieldset>
            )}
            {why}
            <p aria-live="polite" className="min-h-5 text-center text-sm font-semibold text-danger">{error}</p>
            <div className="flex flex-wrap justify-end gap-2">
              {clear}
              <button type="button" onClick={() => ref.current?.close()} className="btn btn-quiet">Cancel</button>
              <button type="submit" disabled={saving} className="btn btn-accent flex-1 sm:flex-none">{saving ? "Saving…" : "Save result"}</button>
            </div>
          </form>
        )}
        {target.kind === "swiss" && <p aria-live="polite" className="mt-3 min-h-5 text-sm font-semibold text-danger">{error}</p>}
      </m.div>
    </dialog>
  );
}

const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1) + (s.endsWith(".") ? "" : ".");
