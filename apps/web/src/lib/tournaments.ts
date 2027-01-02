// Tournament model and format dispatch for the app.
// Until R2 adds the database, tournaments live in this browser (localStorage), read through an
// external store so React and SSR stay consistent. Every derived view (brackets, tables, Swiss
// rounds) is recomputed by the engine from participants + results, never stored.

import {
  assertBestOf,
  drawFromSeeds,
  groupsToKnockoutDraw,
  resolveDoubleElimination,
  resolveKnockout,
  roundRobinSchedule,
  snakeGroups,
  standings,
  swissPairings,
  swissStandings,
  sportById,
  leagueBestOf,
  validateSportResult,
  FIFA_GROUP_TIEBREAKERS,
  LEAGUE_TIEBREAKERS,
  type MatchResult,
  type Participant,
  type RoundRobinResult,
  type SwissResult,
  type SportProfile,
} from "@hostmymatch/competition-engine";

export type Format = "single" | "double" | "roundRobin" | "groups" | "swiss";

export const FORMATS: { id: Format; name: string; blurb: string; good: string }[] = [
  { id: "single", name: "Single elimination", blurb: "Lose once and you are out.", good: "Fast cups, one-day events" },
  { id: "double", name: "Double elimination", blurb: "Out after two losses, with a losers bracket and grand final.", good: "Esports and fighting games" },
  { id: "roundRobin", name: "Round robin league", blurb: "Everyone plays everyone; the table decides.", good: "Leagues and small groups" },
  { id: "groups", name: "Groups then knockout", blurb: "Round-robin groups, the best go through to a bracket.", good: "World Cup style events" },
  { id: "swiss", name: "Swiss", blurb: "Fixed rounds against players on your score. Nobody is knocked out.", good: "Large opens, chess, card games" },
];

export interface Settings {
  bestOf: number; // 1 = single game
  grandFinalReset: boolean;
  groupCount: number;
  qualifyPerGroup: 1 | 2;
  swissRounds: number;
  pointsForDraw: boolean;
}

export interface Tournament {
  id: string;
  name: string;
  game: string;
  /** Sport profile id (ADR 0008). Absent on tournaments made before profiles existed. */
  sport?: string;
  format: Format;
  settings: Settings;
  participants: Participant[];
  /** Knockout-style results keyed by match id (single, double, groups' knockout stage). */
  results: Record<string, MatchResult>;
  /** Round-robin results (league, and each group). */
  leagueResults: RoundRobinResult[];
  /** Swiss: completed rounds (results and byes), plus results reported so far in the current round. */
  swiss: { rounds: SwissResult[][]; byes: string[][]; current?: SwissResult[] };
  createdAt: string;
}

export const DEFAULT_SETTINGS: Settings = { bestOf: 1, grandFinalReset: true, groupCount: 2, qualifyPerGroup: 2, swissRounds: 4, pointsForDraw: true };

const PALETTE = ["#4f7dff", "#ff5c5c", "#2fbf71", "#b86bff", "#ff9f1c", "#18c2c9", "#ff4fa3", "#9aa7bd", "#e5d24b", "#5ad2ff", "#ff7a45", "#8bd450"];

export function toParticipants(names: string[]): Participant[] {
  return names.map((name, i) => ({
    id: `t${i + 1}`,
    name,
    code: name.replace(/[^\p{L}\p{N}]/gu, "").slice(0, 3).toUpperCase() || `T${i + 1}`,
    color: PALETTE[i % PALETTE.length]!,
  }));
}

export const sportOf = (t: Tournament): SportProfile => sportById(t.sport);

/** How many games or sets a league or group match is played over; 1 when a single score decides it. */
export const leagueLength = (t: Tournament) => (t.sport ? leagueBestOf(sportOf(t), t.settings.bestOf) : 1);

/** Validates a result: by the sport's rules when the tournament has a sport, else by best-of alone. */
export function checkSeries(t: Tournament, r: MatchResult, knockout = true) {
  if (t.sport) return validateSportResult(sportOf(t), r, { knockout, bestOf: knockout ? t.settings.bestOf : leagueLength(t) });
  if (knockout && t.settings.bestOf > 1) assertBestOf(r, t.settings.bestOf);
}

/** League points and tie-breaks: the sport's, or the original defaults for older tournaments. */
function leagueRules(t: Tournament, fallback: typeof LEAGUE_TIEBREAKERS) {
  if (t.sport) { const s = sportOf(t); return { tieBreakers: s.tieBreakers, points: s.points }; }
  return { tieBreakers: fallback, points: { win: 3, draw: t.settings.pointsForDraw ? 1 : 0, loss: 0 } };
}

// ---------- derived views per format ----------

export function groupsOf(t: Tournament) {
  const groups = snakeGroups(t.participants, t.settings.groupCount);
  return groups.map((members, g) => {
    const ids = new Set(members.map((m) => m.id));
    const results = t.leagueResults.filter((r) => ids.has(r.home) && ids.has(r.away));
    const fixtures = roundRobinSchedule(members);
    const table = standings(members, results, t.sport ? leagueRules(t, FIFA_GROUP_TIEBREAKERS) : { tieBreakers: FIFA_GROUP_TIEBREAKERS, points: { win: 3, draw: 1, loss: 0 } });
    const done = results.length === fixtures.length;
    return { name: `Group ${String.fromCharCode(65 + g)}`, members, fixtures, results, table, done };
  });
}

export function derive(t: Tournament) {
  switch (t.format) {
    case "single":
      return { kind: "single" as const, state: resolveKnockout(drawFromSeeds(t.participants), t.results) };
    case "double":
      return { kind: "double" as const, state: resolveDoubleElimination(drawFromSeeds(t.participants), t.results, { grandFinalReset: t.settings.grandFinalReset }) };
    case "roundRobin": {
      const fixtures = roundRobinSchedule(t.participants);
      const table = standings(t.participants, t.leagueResults, leagueRules(t, LEAGUE_TIEBREAKERS));
      return { kind: "roundRobin" as const, fixtures, table, results: t.leagueResults };
    }
    case "groups": {
      const groups = groupsOf(t);
      const allDone = groups.every((g) => g.done);
      const knockout = allDone
        ? resolveKnockout(padDraw(groupsToKnockoutDraw(groups.map((g) => g.table), t.settings.qualifyPerGroup)), t.results)
        : null;
      return { kind: "groups" as const, groups, knockout };
    }
    case "swiss": {
      const { rounds, byes } = t.swiss;
      const current = t.swiss.current ?? [];
      const table = swissStandings(t.participants, rounds, byes);
      const finished = rounds.length >= t.settings.swissRounds;
      const next = finished ? null : swissPairings(t.participants, rounds, byes);
      return { kind: "swiss" as const, rounds, byes, table, next, finished, current };
    }
  }
}

/** Groups can yield a non-power-of-two number of qualifiers (e.g. 3 groups x 1); pad with byes. */
function padDraw(draw: (Participant | null)[]): (Participant | null)[] {
  let size = 2;
  while (size < draw.length) size *= 2;
  if (size === draw.length) return draw;
  return drawFromSeeds(draw.filter((p): p is Participant => p !== null));
}

export function champion(t: Tournament): Participant | null {
  const d = derive(t);
  if (d.kind === "single" || d.kind === "double") return d.state.champion;
  if (d.kind === "groups") return d.knockout?.champion ?? null;
  if (d.kind === "roundRobin") return d.results.length === d.fixtures.length ? (d.table[0]?.participant ?? null) : null;
  return d.finished ? (d.table[0]?.participant ?? null) : null;
}

export function progress(t: Tournament): { played: number; total: number } {
  const d = derive(t);
  const n = t.participants.length;
  switch (d.kind) {
    case "single": return { played: Object.keys(t.results).length, total: n - 1 };
    case "double": return { played: Object.keys(t.results).length, total: 2 * n - 2 };
    case "roundRobin": return { played: d.results.length, total: d.fixtures.length };
    case "groups": {
      const groupTotal = d.groups.reduce((s, g) => s + g.fixtures.length, 0);
      const koSize = d.groups.length * t.settings.qualifyPerGroup;
      return { played: t.leagueResults.length + Object.keys(t.results).length, total: groupTotal + Math.max(0, koSize - 1) };
    }
    case "swiss": return { played: d.rounds.reduce((s, r) => s + r.length, 0) + d.current.length, total: t.settings.swissRounds * Math.floor(n / 2) };
  }
}

// ---------- browser store ----------

const KEY = "hmm:tournaments:v1";
const listeners = new Set<() => void>();
let cached: string | null | undefined;

const read = () => {
  try { return localStorage.getItem(KEY); } catch { return null; }
};

export function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cached = undefined; listener(); } };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(listener); window.removeEventListener("storage", onStorage); };
}

export function getSnapshot(): string {
  if (cached === undefined) cached = read() ?? "[]";
  return cached ?? "[]";
}

export const getServerSnapshot = () => undefined;

export function parseAll(raw: string | undefined): Tournament[] {
  if (!raw) return [];
  try { return JSON.parse(raw) as Tournament[]; } catch { return []; }
}

function write(list: Tournament[]) {
  cached = JSON.stringify(list);
  try { localStorage.setItem(KEY, cached); } catch { /* storage unavailable: keep in memory */ }
  listeners.forEach((l) => l());
}

export function saveTournament(t: Tournament) {
  const list = parseAll(getSnapshot()).filter((x) => x.id !== t.id);
  write([t, ...list]);
}

/** Adds several at once after the person's own, leaving any that are already here untouched. */
export function addTournaments(more: Tournament[]) {
  const list = parseAll(getSnapshot());
  const have = new Set(list.map((t) => t.id));
  write([...list, ...more.filter((t) => !have.has(t.id))]);
}

export function removeTournaments(match: (t: Tournament) => boolean) {
  write(parseAll(getSnapshot()).filter((t) => !match(t)));
}

export function deleteTournament(id: string) {
  write(parseAll(getSnapshot()).filter((x) => x.id !== id));
}

/** Applies a change and keeps it only if the engine still accepts the whole tournament. */
export function updateTournament(t: Tournament, change: (t: Tournament) => Tournament): Tournament {
  const next = change(structuredClone(t));
  derive(next); // throws on an invalid state, so nothing invalid is ever saved
  saveTournament(next);
  return next;
}

export const newId = () => Math.random().toString(36).slice(2, 10);
