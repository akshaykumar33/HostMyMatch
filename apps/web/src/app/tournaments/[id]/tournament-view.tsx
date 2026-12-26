"use client";
import { Photo } from "@/components/photo";
import { photoForSport } from "@/lib/photos";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { InvalidResultError, winningSide, type KnockoutMatch, type MatchResult, type Participant } from "@hostmymatch/competition-engine";
import { Bracket } from "@/components/bracket";
import { StatusChip, statusOf } from "@/components/status-chip";
import { TeamBadge } from "@/components/team-badge";
import { TeamRibbon } from "@/components/team-ribbon";
import { FORMATS, champion, checkSeries, deleteTournament, derive, progress, updateTournament, type Tournament, sportOf } from "@/lib/tournaments";
import { useTournaments } from "@/lib/use-tournaments";

type Target =
  | { kind: "ko"; id: string; home: Participant; away: Participant; existing: MatchResult | null }
  | { kind: "league"; home: Participant; away: Participant; existing: MatchResult | null }
  | { kind: "swiss"; home: Participant; away: Participant };

const TABS = ["Overview", "Bracket", "Matches", "Participants"] as const;
type Tab = (typeof TABS)[number];

export function TournamentView() {
  const { id } = useParams<{ id: string }>();
  const list = useTournaments();
  const [tab, setTab] = useState<Tab>("Overview");
  const [target, setTarget] = useState<Target | null>(null);

  if (list === null) return <p className="px-8 py-10 text-ink-3">Loading tournament…</p>;
  const t = list.find((x) => x.id === id);
  if (!t) {
    return (
      <div className="px-8 py-16">
        <p className="display text-4xl font-black">Tournament not found</p>
        <p className="mt-2 text-ink-2">It may have been deleted, or it was created in another browser.</p>
        <Link href="/tournaments" className="mt-6 inline-block font-semibold text-signal underline underline-offset-4">Back to tournaments</Link>
      </div>
    );
  }

  const d = derive(t);
  const p = progress(t);
  const champ = champion(t);
  const format = FORMATS.find((f) => f.id === t.format)!;
  const tabLabel = (x: Tab) => (x === "Bracket" ? (t.format === "roundRobin" || t.format === "swiss" ? "Standings" : "Bracket") : x);
  const pct = p.total ? Math.round((p.played / p.total) * 100) : 0;

  return (
    <div>
      <header className="relative isolate overflow-hidden border-b border-line bg-surface">
        <Photo photo={photoForSport(t.sport)} fade="left" priority />
        <TeamRibbon teams={t.participants.slice(0, 24)} className="absolute inset-x-0 top-0 h-1.5 opacity-90" />
        <div aria-hidden className="absolute -right-16 top-0 hidden h-full w-[30%] bg-blue/85 mix-blend-multiply md:block" style={{ transform: "skewX(-12deg)" }} />
        <div className="absolute right-8 top-1/2 hidden -translate-y-1/2 text-right md:block lg:right-16">
          <p className="score text-7xl text-white lg:text-8xl">{p.played}<span className="text-white/45">/{p.total}</span></p>
          <p className="kicker text-white/80">matches played</p>
        </div>
        <div className="relative mx-auto max-w-7xl px-4 pb-0 pt-8 sm:px-8 md:pr-[34%]">
          <div className="flex flex-wrap items-center gap-3 text-sm text-ink-3">
            <Link href="/tournaments" className="hover:text-ink">Tournaments</Link>
            <span aria-hidden>/</span>
            <StatusChip status={statusOf(p.played, p.total)} />
          </div>
          <h1 className="headline mt-4 text-6xl text-white sm:text-7xl">{t.name}</h1>
          <p className="mt-2 text-ink-2">
            {t.game || "Any sport or game"}, {format.name}{t.settings.bestOf > 1 && t.format !== "roundRobin" && t.format !== "swiss" ? `, best of ${t.settings.bestOf}` : ""}, {t.participants.length} entrants
          </p>
          <div className="mt-4 flex items-center gap-3">
            <div aria-hidden className="h-1.5 w-48 overflow-hidden rounded bg-surface-3"><div className="h-full bg-signal" style={{ width: `${pct}%` }} /></div>
            <span className="tabular text-sm text-ink-3">{p.played} of {p.total} matches played</span>
          </div>
          <div role="tablist" aria-label="Tournament sections" className="mt-6 flex gap-1 overflow-x-auto">
            {TABS.map((x) => (
              <button key={x} role="tab" aria-selected={tab === x} onClick={() => setTab(x)}
                className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold ${tab === x ? "border-signal text-ink" : "border-transparent text-ink-3 hover:text-ink"}`}>
                {tabLabel(x)}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div role="tabpanel" className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
        {tab === "Overview" && <Overview t={t} champ={champ} onReport={setTarget} onOpen={setTab} />}
        {tab === "Bracket" && <FormatView t={t} d={d} onReport={setTarget} />}
        {tab === "Matches" && <MatchList t={t} onReport={setTarget} />}
        {tab === "Participants" && <Participants t={t} />}
      </div>

      {target && <ReportDialog t={t} target={target} onClose={() => setTarget(null)} />}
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
      if (!done) out.push({ label: `Swiss round ${t.swiss.rounds.length + 1}`, target: { kind: "swiss", home: pr.home, away: pr.away } });
    }
  }
  return out;
}

function Overview({ t, champ, onReport, onOpen }: { t: Tournament; champ: Participant | null; onReport: (x: Target) => void; onOpen: (x: Tab) => void }) {
  const open = openMatches(t);
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section aria-labelledby="up-next">
        <h2 id="up-next" className="display text-3xl font-black">Up next</h2>
        {open.length === 0 ? (
          <p className="mt-3 text-ink-2">{champ ? "Every match is played." : "Nothing to play right now."}</p>
        ) : (
          <ul className="mt-4 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
            {open.slice(0, 8).map((m, i) => <MatchRow key={i} label={m.label} target={m.target} onReport={onReport} />)}
          </ul>
        )}
        {open.length > 8 && <button onClick={() => onOpen("Matches")} className="mt-3 text-sm font-semibold text-signal underline underline-offset-4">See all {open.length} matches to play</button>}
      </section>
      <aside className="grid content-start gap-4">
        <div className={`slab p-5 ${champ ? "bg-signal text-[#14162b]" : "bg-surface"}`}>
          <p className="text-sm font-semibold">{champ ? "Champion" : "Champion"}</p>
          {champ ? (
            <div className="mt-2 flex items-center gap-3"><TeamBadge team={champ} size="md" /><span className="display text-4xl font-black">{champ.name}</span></div>
          ) : (
            <p className="mt-1 text-ink-2">Decided when the last match is confirmed.</p>
          )}
        </div>
        <button onClick={() => onOpen("Bracket")} className="rounded-lg border border-line bg-surface px-5 py-4 text-left hover:border-line-strong">
          <span className="font-semibold">Open the {t.format === "roundRobin" || t.format === "swiss" ? "standings" : "bracket"}</span>
          <span className="block text-sm text-ink-3">{FORMATS.find((f) => f.id === t.format)!.blurb}</span>
        </button>
      </aside>
    </div>
  );
}

function MatchRow({ label, target, onReport }: { label: string; target: Target; onReport: (x: Target) => void }) {
  return (
    <li className="flex flex-wrap items-center gap-3 px-4 py-3">
      <span className="w-full text-xs font-semibold text-[#9db5ff] sm:w-40">{label}</span>
      <span className="flex min-w-0 flex-1 items-center gap-2"><TeamBadge team={target.home} /><span className="truncate font-medium">{target.home.name}</span></span>
      <span className="text-ink-3">v</span>
      <span className="flex min-w-0 flex-1 items-center gap-2"><TeamBadge team={target.away} /><span className="truncate font-medium">{target.away.name}</span></span>
      <button onClick={() => onReport(target)} className="chip h-9 bg-signal px-4 text-sm font-bold text-[#14162b] hover:brightness-95" aria-label={`Report ${target.home.name} versus ${target.away.name}`}>
        Report
      </button>
    </li>
  );
}

function MatchList({ t, onReport }: { t: Tournament; onReport: (x: Target) => void }) {
  const open = openMatches(t);
  return (
    <section aria-labelledby="all-open">
      <h2 id="all-open" className="display text-3xl font-black">Matches to play</h2>
      {open.length === 0 ? <p className="mt-3 text-ink-2">Nothing waiting for a result.</p> : (
        <ul className="mt-4 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
          {open.map((m, i) => <MatchRow key={i} label={m.label} target={m.target} onReport={onReport} />)}
        </ul>
      )}
    </section>
  );
}

// ---------- format views ----------

function FormatView({ t, d, onReport }: { t: Tournament; d: ReturnType<typeof derive>; onReport: (x: Target) => void }) {
  const koSelect = (m: KnockoutMatch) => {
    if (m.home && m.away && (m.status === "ready" || m.status === "complete")) onReport({ kind: "ko", id: m.id, home: m.home, away: m.away, existing: m.result });
  };
  switch (d.kind) {
    case "single":
      return <Bracket state={d.state} onSelect={koSelect} />;
    case "double":
      return (
        <div className="grid gap-10">
          <section aria-label="Winners bracket"><h2 className="display mb-3 text-3xl font-black">Winners bracket</h2>
            <Bracket state={{ rounds: d.state.winners, champion: null }} onSelect={koSelect} showChampion={false} roundLabel={(r) => `Winners round ${r}`} /></section>
          {d.state.losers.length > 0 && (
            <section aria-label="Losers bracket"><h2 className="display mb-3 text-3xl font-black">Losers bracket</h2>
              <Bracket state={{ rounds: d.state.losers, champion: null }} onSelect={koSelect} showChampion={false} connectors={false} still roundLabel={(r) => `Losers round ${r}`} /></section>
          )}
          <section aria-label="Grand final"><h2 className="display mb-3 text-3xl font-black">Grand final</h2>
            <Bracket state={{ rounds: d.state.grandFinal.map((m) => [m]), champion: d.state.champion }} onSelect={koSelect} connectors={false} still roundLabel={(r) => (r === 1 ? "Grand final" : "Reset")} /></section>
        </div>
      );
    case "roundRobin":
      return <League t={t} table={d.table} fixtures={d.fixtures} onReport={onReport} />;
    case "groups":
      return (
        <div className="grid gap-10">
          <div className="grid gap-8 xl:grid-cols-2">
            {d.groups.map((g) => (
              <section key={g.name} aria-label={g.name}><h2 className="display mb-3 text-3xl font-black">{g.name}</h2>
                <League t={t} table={g.table} fixtures={g.fixtures} onReport={onReport} compact qualify={t.settings.qualifyPerGroup} /></section>
            ))}
          </div>
          <section aria-label="Knockout stage"><h2 className="display mb-3 text-3xl font-black">Knockout stage</h2>
            {d.knockout ? <Bracket state={d.knockout} onSelect={koSelect} /> : <p className="text-ink-2">The bracket is drawn when every group match is played.</p>}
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
    <div className="overflow-hidden rounded-lg border border-line bg-surface">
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
                {r.position <= qualify && <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-live" />}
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
  t: Tournament; table: Row[]; fixtures: { home: Participant; away: Participant; round: number }[]; onReport: (x: Target) => void; compact?: boolean; qualify?: number;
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
            <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
              {fixtures.filter((f) => f.round === r).map((f) => {
                const res = resultFor(f.home.id, f.away.id);
                const flipped = res && res.home !== f.home.id;
                const hs = res ? (flipped ? res.awayScore : res.homeScore) : null;
                const as = res ? (flipped ? res.homeScore : res.awayScore) : null;
                return (
                  <li key={`${f.home.id}-${f.away.id}`}>
                    <button onClick={() => onReport({ kind: "league", home: f.home, away: f.away, existing: res ? { home: hs!, away: as! } : null })}
                      className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-surface-2"
                      aria-label={res ? `${f.home.name} ${hs}, ${f.away.name} ${as}. Edit result` : `Report ${f.home.name} versus ${f.away.name}`}>
                      <span className="min-w-0 flex-1 truncate text-right">{f.home.name}</span>
                      <span className={`tabular w-14 text-center font-bold ${res ? "" : "text-[#9db5ff]"}`}>{res ? `${hs} - ${as}` : "Report"}</span>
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

function Swiss({ t, d, onReport }: { t: Tournament; d: Extract<ReturnType<typeof derive>, { kind: "swiss" }>; onReport: (x: Target) => void }) {
  const rows = d.table.map((r) => ({ participant: r.participant, points: r.points, position: r.position, buchholz: r.buchholz }));
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div>
        <h2 className="display mb-3 text-3xl font-black">Standings</h2>
        <Table rows={rows} extra={(r) => (r as Row & { buchholz: number }).buchholz} />
      </div>
      <div className="grid content-start gap-4">
        <h2 className="display text-3xl font-black">{d.finished ? "All rounds played" : `Round ${t.swiss.rounds.length + 1} of ${t.settings.swissRounds}`}</h2>
        {d.next && (
          <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
            {d.next.map((pr) => {
              const res = pr.away ? d.current.find((r) => r.home === pr.home.id && r.away === pr.away!.id) : null;
              return (
                <li key={pr.id} className="flex items-center gap-2 px-3 py-2 text-sm">
                  <span className="min-w-0 flex-1 truncate text-right">{pr.home.name}</span>
                  {pr.away ? (
                    res ? <span className="tabular w-20 text-center font-bold">{res.homePoints === 0.5 ? "½ - ½" : `${res.homePoints} - ${1 - res.homePoints}`}</span>
                      : <button onClick={() => onReport({ kind: "swiss", home: pr.home, away: pr.away! })} className="w-20 text-center font-bold text-[#9db5ff] hover:underline" aria-label={`Report ${pr.home.name} versus ${pr.away.name}`}>Report</button>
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

function Participants({ t }: { t: Tournament }) {
  return (
    <section aria-labelledby="entrants">
      <h2 id="entrants" className="display text-3xl font-black">{t.participants.length} entrants</h2>
      <ol className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {t.participants.map((p, i) => (
          <li key={p.id} className="flex items-center gap-3 rounded-lg border border-line bg-surface px-4 py-3">
            <span className="tabular w-6 text-sm text-ink-3">{i + 1}</span><TeamBadge team={p} /><span className="font-medium">{p.name}</span>
          </li>
        ))}
      </ol>
      <DangerZone t={t} />
    </section>
  );
}

function DangerZone({ t }: { t: Tournament }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  return (
    <div className="mt-10 rounded-lg border border-attention/40 p-4">
      <p className="font-semibold">Delete this tournament</p>
      <p className="text-sm text-ink-3">Removes it and every result from this browser. This cannot be undone.</p>
      {confirming ? (
        <div className="mt-3 flex gap-2">
          <button onClick={() => { deleteTournament(t.id); router.push("/tournaments"); }} className="h-10 rounded-md bg-attention px-4 text-sm font-bold text-white">Delete {t.name}</button>
          <button onClick={() => setConfirming(false)} className="h-10 rounded-md border border-line-strong px-4 text-sm">Keep it</button>
        </div>
      ) : (
        <button onClick={() => setConfirming(true)} className="mt-3 h-10 rounded-md border border-attention/60 px-4 text-sm font-semibold text-[#ff9a9a]">Delete tournament</button>
      )}
    </div>
  );
}

// ---------- reporting ----------

function ReportDialog({ t, target, onClose }: { t: Tournament; target: Target; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const ids = useId();
  const existing = target.kind === "swiss" ? null : target.existing;
  const [home, setHome] = useState(existing ? String(existing.home) : "");
  const [away, setAway] = useState(existing ? String(existing.away) : "");
  const [penHome, setPenHome] = useState(existing?.penalties ? String(existing.penalties.home) : "");
  const [penAway, setPenAway] = useState(existing?.penalties ? String(existing.penalties.away) : "");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { ref.current?.showModal(); }, []);

  const sport = sportOf(t);
  const series = sport.entry.kind === "series" && t.settings.bestOf > 1;
  const outcome = t.sport !== undefined && sport.entry.kind === "outcome";
  const unit = sport.entry.kind === "outcome" ? "Result" : sport.entry.unit;
  const deciderLabel = !t.sport ? "penalty shoot-out" : sport.decider.kind === "shootout" ? sport.decider.label.toLowerCase() : null;
  const needsPens = target.kind === "ko" && !series && deciderLabel !== null && home !== "" && home === away;

  function save(change: (x: Tournament) => Tournament) {
    try { updateTournament(t, change); onClose(); }
    catch (e) {
      setError(e instanceof InvalidResultError || e instanceof RangeError ? sentence(e.message)
        : "That result conflicts with later results. Clear the later matches first.");
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (target.kind === "swiss") return;
    const n = (s: string) => (s.trim() === "" ? NaN : Number(s));
    const r: MatchResult = { home: n(home), away: n(away) };
    if ([r.home, r.away].some((v) => !Number.isInteger(v) || v < 0)) return setError("Enter both scores as whole numbers.");
    if (target.kind === "ko") {
      if (needsPens) {
        r.penalties = { home: n(penHome), away: n(penAway) };
        if ([r.penalties.home, r.penalties.away].some((v) => !Number.isInteger(v) || v < 0)) return setError(`A level knockout match needs a ${deciderLabel} result with a winner.`);
      }
      try { checkSeries(t, r); winningSide(r); } catch (err) { return setError(sentence((err as Error).message)); }
      save((x) => ({ ...x, results: { ...x.results, [target.id]: r } }));
    } else {
      try { checkSeries(t, r, false); } catch (err) { return setError(sentence((err as Error).message)); }
      const { home: h, away: a } = target;
      save((x) => ({ ...x, leagueResults: [...x.leagueResults.filter((lr) => !((lr.home === h.id && lr.away === a.id) || (lr.home === a.id && lr.away === h.id))), { home: h.id, away: a.id, homeScore: r.home, awayScore: r.away }] }));
    }
  }

  function swiss(points: 1 | 0.5 | 0) {
    if (target.kind !== "swiss") return;
    save((x) => {
      const current = [...(x.swiss.current ?? []), { home: target.home.id, away: target.away.id, homePoints: points }];
      const d = derive(x);
      const pairs = d.kind === "swiss" && d.next ? d.next.filter((p) => p.away) : [];
      if (current.length === pairs.length) {
        const byes = d.kind === "swiss" && d.next ? d.next.filter((p) => !p.away).map((p) => p.home.id) : [];
        return { ...x, swiss: { rounds: [...x.swiss.rounds, current], byes: [...x.swiss.byes, byes], current: [] } };
      }
      return { ...x, swiss: { ...x.swiss, current } };
    });
  }

  const input = "tabular h-14 w-20 rounded-md border border-line-strong bg-surface-2 text-center text-2xl font-bold text-ink outline-none focus:border-signal";

  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby={`${ids}-t`} className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-xl border border-line-strong bg-surface p-0 text-ink backdrop:bg-black/70">
      <div className="p-6">
        <h2 id={`${ids}-t`} className="display text-3xl font-black">{target.home.name} v {target.away.name}</h2>
        {target.kind === "swiss" ? (
          <div className="mt-5 grid gap-2">
            <button onClick={() => swiss(1)} className="h-12 rounded-md bg-surface-2 font-semibold hover:bg-surface-3">{target.home.name} won</button>
            {sport.allowsDraw && <button onClick={() => swiss(0.5)} className="h-12 rounded-md bg-surface-2 font-semibold hover:bg-surface-3">Draw</button>}
            <button onClick={() => swiss(0)} className="h-12 rounded-md bg-surface-2 font-semibold hover:bg-surface-3">{target.away.name} won</button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="mt-5 grid gap-4">
            {series && target.kind === "ko" && <p className="text-sm text-ink-2">Best of {t.settings.bestOf}: enter {unit.toLowerCase()} won.</p>}
            {!series && t.settings.bestOf > 1 && target.kind === "ko" && <p className="text-sm text-ink-2">Best of {t.settings.bestOf}: enter games won.</p>}
            {outcome ? (
              <div role="group" aria-label="Result" className="grid grid-cols-3 gap-2">
                {([[1, 0, `${target.home.name} won`], [1, 1, "Draw"], [0, 1, `${target.away.name} won`]] as const).map(([h, a, text]) => {
                  const on = home === String(h) && away === String(a);
                  return (
                    <button key={text} type="button" aria-pressed={on} onClick={() => { setHome(String(h)); setAway(String(a)); setError(null); }}
                      className={`min-h-12 rounded-md px-2 text-sm font-semibold ${on ? "bg-volt text-night" : "bg-surface-2 hover:bg-surface-3"}`}>{text}</button>
                  );
                })}
              </div>
            ) : (<>
            {t.sport && !series && <p className="text-center text-sm font-semibold text-ink-2">{unit}</p>}
            <div className="flex items-end justify-center gap-4">
              <label className="grid gap-1 text-center text-sm">{target.home.name}<input autoFocus inputMode="numeric" value={home} onChange={(e) => { setHome(e.target.value); setError(null); }} className={input} /></label>
              <span aria-hidden className="pb-4 text-ink-3">-</span>
              <label className="grid gap-1 text-center text-sm">{target.away.name}<input inputMode="numeric" value={away} onChange={(e) => { setAway(e.target.value); setError(null); }} className={input} /></label>
            </div>
            </>)}
            {needsPens && (
              <fieldset className="flex flex-wrap items-end justify-center gap-4">
                <legend className="mb-2 w-full text-center text-sm font-semibold">Level: {deciderLabel}</legend>
                <label className="grid gap-1 text-center text-sm">{target.home.name}<input inputMode="numeric" value={penHome} onChange={(e) => setPenHome(e.target.value)} className={input} /></label>
                <label className="grid gap-1 text-center text-sm">{target.away.name}<input inputMode="numeric" value={penAway} onChange={(e) => setPenAway(e.target.value)} className={input} /></label>
              </fieldset>
            )}
            <p aria-live="polite" className="min-h-5 text-center text-sm font-semibold text-attention">{error}</p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => ref.current?.close()} className="h-11 rounded-md border border-line-strong px-4 text-sm">Cancel</button>
              <button type="submit" className="chip h-11 bg-signal px-6 text-sm font-bold text-[#14162b]">Save result</button>
            </div>
          </form>
        )}
        {target.kind === "swiss" && <p aria-live="polite" className="mt-3 min-h-5 text-sm font-semibold text-attention">{error}</p>}
      </div>
    </dialog>
  );
}

const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1) + (s.endsWith(".") ? "" : ".");
