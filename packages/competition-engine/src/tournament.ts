// A whole tournament as data: settings, entrants and recorded results, plus everything derived from
// them. The website and the API both use this file, so a score the site accepts is a score the
// server accepts, and a bracket looks the same wherever it is kept.
//
// Every result is stored under a match key:
//   knockout          the engine's match id, such as R1M2, W2M1 or GF1
//   league and groups "<home id>:<away id>"
//   Swiss             "S<round>:<home id>:<away id>", scored 1-0, 0-1 or 1-1 for a draw

import { resolveDoubleElimination } from './double-elimination.ts';
import { drawFromSeeds, InvalidResultError, resolveKnockout, type MatchResult, type Participant } from './knockout.ts';
import { assertBestOf, groupsToKnockoutDraw, snakeGroups } from './multi-stage.ts';
import { FIFA_GROUP_TIEBREAKERS, LEAGUE_TIEBREAKERS, roundRobinSchedule, standings, type RoundRobinResult } from './round-robin.ts';
import { leagueBestOf, sportById, validateSportResult, type FormatId, type SportProfile } from './sports.ts';
import { swissPairings, swissStandings, type SwissResult } from './swiss.ts';

export interface TournamentSettings {
  bestOf: number; // 1 = single game
  grandFinalReset: boolean;
  groupCount: number;
  qualifyPerGroup: 1 | 2;
  swissRounds: number;
  pointsForDraw: boolean;
}

export const DEFAULT_SETTINGS: TournamentSettings = { bestOf: 1, grandFinalReset: true, groupCount: 2, qualifyPerGroup: 2, swissRounds: 4, pointsForDraw: true };

export interface TournamentSetup {
  format: FormatId;
  /** Sport profile id (ADR-0008). Absent on tournaments made before profiles existed. */
  sport?: string;
  settings: TournamentSettings;
  participants: Participant[];
}

export interface TournamentResults {
  /** Knockout-style results keyed by match id (single, double, groups' knockout stage). */
  results: Record<string, MatchResult>;
  /** Round-robin results (league, and each group). */
  leagueResults: RoundRobinResult[];
  /** Swiss: completed rounds (results and byes), plus results reported so far in the current round. */
  swiss: { rounds: SwissResult[][]; byes: string[][]; current?: SwissResult[] };
}

export type TournamentData = TournamentSetup & TournamentResults;

/** Results by match key, the way the database keeps them. */
export type Recorded = Readonly<Record<string, MatchResult>>;

export const MAX_ENTRANTS = 128;

/** What stops a tournament from being run as set up, in words for the organizer; null when it can be. */
export function setupProblem({ format, settings: s }: Pick<TournamentSetup, 'format' | 'settings'>, names: readonly string[]): string | null {
  if (names.length < 2) return 'Add at least two teams or players, one per line.';
  if (names.length > MAX_ENTRANTS) return `This version supports up to ${MAX_ENTRANTS} entrants.`;
  if (new Set(names.map((n) => n.toLowerCase())).size !== names.length) return 'Two entrants have the same name. Make each one unique.';
  if (format === 'groups') {
    if (!Number.isInteger(s.groupCount) || s.groupCount < 1) return 'Choose how many groups to play.';
    if (s.qualifyPerGroup !== 1 && s.qualifyPerGroup !== 2) return 'One or two entrants can go through from each group.';
    if (names.length < s.groupCount * 2) return `${s.groupCount} groups need at least ${s.groupCount * 2} entrants.`;
    if (s.qualifyPerGroup === 2 && s.groupCount % 2 !== 0) return 'With two going through per group, use an even number of groups.';
    if (s.groupCount * s.qualifyPerGroup < 2) return 'At least two entrants must reach the knockout stage.';
  }
  if (format === 'swiss') {
    if (!Number.isInteger(s.swissRounds) || s.swissRounds < 1) return 'Choose how many Swiss rounds to play.';
    if (s.swissRounds > names.length - 1) return `Swiss with ${names.length} entrants can run at most ${names.length - 1} rounds.`;
  }
  return null;
}

export const sportOf = (t: Pick<TournamentSetup, 'sport'>): SportProfile => sportById(t.sport);

/** How many games or sets a league or group match is played over; 1 when a single score decides it. */
export const leagueLength = (t: Pick<TournamentSetup, 'sport' | 'settings'>) => (t.sport ? leagueBestOf(sportOf(t), t.settings.bestOf) : 1);

/** Validates a result: by the sport's rules when the tournament has a sport, else by best-of alone. */
export function checkSeries(t: Pick<TournamentSetup, 'sport' | 'settings'>, r: MatchResult, knockout = true) {
  if (r.retired || r.walkover) return checkUnfinished(t, r, knockout);
  if (t.sport) return validateSportResult(sportOf(t), r, { knockout, bestOf: knockout ? t.settings.bestOf : leagueLength(t) });
  if (knockout && t.settings.bestOf > 1) assertBestOf(r, t.settings.bestOf);
}

/** A retirement keeps the score as it stood; a walkover has none. How either counts in a table differs by sport, so only knockout matches take them. */
function checkUnfinished(t: Pick<TournamentSetup, 'sport' | 'settings'>, r: MatchResult, knockout: boolean) {
  if (!knockout) throw new InvalidResultError('a retirement or walkover can only be recorded in a knockout match');
  if (!r.retired) throw new InvalidResultError('say which side did not turn up');
  if (r.penalties) throw new InvalidResultError('a match that was not finished has no shoot-out');
  if (![r.home, r.away].every((v) => Number.isInteger(v) && v >= 0)) throw new InvalidResultError('scores must be whole numbers, zero or more');
  const scoreless = r.walkover ? 'a walkover has no score' : t.sport && sportOf(t).entry.kind === 'outcome' ? 'this sport has no score to keep when a side retires' : null;
  if (scoreless && r.home + r.away > 0) throw new InvalidResultError(scoreless);
  const need = Math.ceil(t.settings.bestOf / 2);
  if (t.settings.bestOf > 1 && Math.max(r.home, r.away) >= need) throw new InvalidResultError(`a side with ${need} already won, so the match was finished`);
}

/** League points and tie-breaks: the sport's, or the original defaults for older tournaments. */
function leagueRules(t: TournamentSetup, fallback: typeof LEAGUE_TIEBREAKERS) {
  if (t.sport) { const s = sportOf(t); return { tieBreakers: s.tieBreakers, points: s.points }; }
  return { tieBreakers: fallback, points: { win: 3, draw: t.settings.pointsForDraw ? 1 : 0, loss: 0 } };
}

export function groupsOf(t: TournamentData) {
  const groups = snakeGroups(t.participants, t.settings.groupCount);
  return groups.map((members, g) => {
    const ids = new Set(members.map((m) => m.id));
    const results = t.leagueResults.filter((r) => ids.has(r.home) && ids.has(r.away));
    const fixtures = roundRobinSchedule(members);
    const table = standings(members, results, t.sport ? leagueRules(t, FIFA_GROUP_TIEBREAKERS) : { tieBreakers: FIFA_GROUP_TIEBREAKERS, points: { win: 3, draw: 1, loss: 0 } });
    return { name: `Group ${String.fromCharCode(65 + g)}`, members, fixtures, results, table, done: results.length === fixtures.length };
  });
}

/** Brackets, tables and pairings, worked out again from the entrants and results every time. */
export function derive(t: TournamentData) {
  switch (t.format) {
    case 'single':
      return { kind: 'single' as const, state: resolveKnockout(drawFromSeeds(t.participants), t.results) };
    case 'double':
      return { kind: 'double' as const, state: resolveDoubleElimination(drawFromSeeds(t.participants), t.results, { grandFinalReset: t.settings.grandFinalReset }) };
    case 'roundRobin': {
      const fixtures = roundRobinSchedule(t.participants);
      const table = standings(t.participants, t.leagueResults, leagueRules(t, LEAGUE_TIEBREAKERS));
      return { kind: 'roundRobin' as const, fixtures, table, results: t.leagueResults };
    }
    case 'groups': {
      const groups = groupsOf(t);
      const knockout = groups.every((g) => g.done)
        ? resolveKnockout(padDraw(groupsToKnockoutDraw(groups.map((g) => g.table), t.settings.qualifyPerGroup)), t.results)
        : null;
      return { kind: 'groups' as const, groups, knockout };
    }
    case 'swiss': {
      const { rounds, byes } = t.swiss;
      const current = t.swiss.current ?? [];
      const table = swissStandings(t.participants, rounds, byes);
      const finished = rounds.length >= t.settings.swissRounds;
      const next = finished ? null : swissPairings(t.participants, rounds, byes);
      return { kind: 'swiss' as const, rounds, byes, table, next, finished, current };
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

export function champion(t: TournamentData): Participant | null {
  const d = derive(t);
  if (d.kind === 'single' || d.kind === 'double') return d.state.champion;
  if (d.kind === 'groups') return d.knockout?.champion ?? null;
  if (d.kind === 'roundRobin') return d.results.length === d.fixtures.length ? (d.table[0]?.participant ?? null) : null;
  return d.finished ? (d.table[0]?.participant ?? null) : null;
}

/** How many matches the tournament takes, known before any is played. */
export function matchTotal({ format, settings }: Pick<TournamentSetup, 'format' | 'settings'>, entrants: number): number {
  const league = (n: number) => (n * (n - 1)) / 2;
  switch (format) {
    case 'single': return entrants - 1;
    case 'double': return 2 * entrants - 2;
    case 'roundRobin': return league(entrants);
    case 'groups': {
      const { groupCount, qualifyPerGroup } = settings;
      const small = Math.floor(entrants / groupCount);
      const bigger = entrants % groupCount;
      return bigger * league(small + 1) + (groupCount - bigger) * league(small) + Math.max(0, groupCount * qualifyPerGroup - 1);
    }
    case 'swiss': return settings.swissRounds * Math.floor(entrants / 2);
  }
}

export function progress(t: TournamentData): { played: number; total: number } {
  return { played: Object.keys(recordedOf(t)).length, total: matchTotal(t, t.participants.length) };
}

// ---------- recording ----------

const swissKey = (round: number, home: string, away: string) => `S${round}:${home}:${away}`;

/** Every result of a tournament under its match key. */
export function recordedOf(t: TournamentResults): Record<string, MatchResult> {
  const out: Record<string, MatchResult> = { ...t.results };
  for (const r of t.leagueResults) out[`${r.home}:${r.away}`] = { home: r.homeScore, away: r.awayScore };
  [...t.swiss.rounds, t.swiss.current ?? []].forEach((round, i) => {
    for (const r of round) out[swissKey(i + 1, r.home, r.away)] = r.homePoints === 0.5 ? { home: 1, away: 1 } : { home: r.homePoints, away: 1 - r.homePoints };
  });
  return out;
}

/** Rebuilds a tournament from its setup and its results by match key. Throws if they do not fit. */
export function assemble(setup: TournamentSetup, recorded: Recorded): TournamentData {
  const { format, settings, participants } = setup;
  const t: TournamentData = { format, ...(setup.sport ? { sport: setup.sport } : {}), settings, participants, results: {}, leagueResults: [], swiss: { rounds: [], byes: [] } };
  if (format === 'swiss') {
    t.swiss = swissFrom(setup, recorded);
  } else {
    for (const [key, r] of Object.entries(recorded)) {
      if (!key.includes(':')) { t.results[key] = r; continue; }
      const [home, away, extra] = key.split(':');
      if (!home || !away || extra !== undefined || format === 'single' || format === 'double') throw new InvalidResultError(`there is no match ${key} in this tournament`);
      t.leagueResults.push({ home, away, homeScore: r.home, awayScore: r.away });
    }
    if (format === 'roundRobin' && Object.keys(t.results).length > 0) throw new InvalidResultError('league results are recorded for two entrants');
  }
  const d = derive(t);
  if (d.kind === 'groups') {
    if (d.groups.reduce((n, g) => n + g.results.length, 0) !== t.leagueResults.length) throw new InvalidResultError('those two are not in the same group');
    if (!d.knockout && Object.keys(t.results).length > 0) throw new InvalidResultError('the knockout stage starts when every group match is played');
  }
  return t;
}

/** Plays the pairings forward: a round counts once every match in it has a result. */
function swissFrom({ settings, participants }: TournamentSetup, recorded: Recorded): TournamentResults['swiss'] {
  const swiss: TournamentResults['swiss'] = { rounds: [], byes: [], current: [] };
  const left = new Map(Object.entries(recorded));
  while (left.size > 0 && swiss.rounds.length < settings.swissRounds) {
    const pairings = swissPairings(participants, swiss.rounds, swiss.byes) ?? [];
    const games = pairings.filter((p) => p.away);
    const played: SwissResult[] = [];
    for (const p of games) {
      const key = swissKey(p.round, p.home.id, p.away!.id);
      const r = left.get(key);
      if (!r) continue;
      left.delete(key);
      if (![r.home, r.away].every((v) => v === 0 || v === 1) || r.home + r.away === 0) throw new InvalidResultError('a Swiss match is a win, a draw or a loss');
      played.push({ home: p.home.id, away: p.away!.id, homePoints: r.home === r.away ? 0.5 : r.home === 1 ? 1 : 0 });
    }
    if (games.length === 0 || played.length < games.length) { swiss.current = played; break; }
    swiss.rounds.push(played);
    swiss.byes.push(pairings.filter((p) => !p.away).map((p) => p.home.id));
  }
  if (left.size > 0) throw new InvalidResultError('that match is not in the current round');
  return swiss;
}

/** Who played each recorded knockout match. */
function lineups(t: TournamentData): Map<string, string> {
  const d = derive(t);
  const matches = d.kind === 'single' ? d.state.rounds.flat()
    : d.kind === 'double' ? [...d.state.winners.flat(), ...d.state.losers.flat(), ...d.state.grandFinal]
    : d.kind === 'groups' ? (d.knockout?.rounds.flat() ?? []) : [];
  return new Map(matches.filter((m) => t.results[m.id]).map((m) => [m.id, `${m.home?.id} v ${m.away?.id}`]));
}

const LATER = 'A later match was already played on the strength of this one. Clear the later match first.';

/** The key a league or group match is kept under: the fixture's own home and away order. */
function fixtureKey(setup: TournamentSetup, key: string): { key: string; flipped: boolean } {
  const [a, b] = key.split(':');
  const groups = setup.format === 'groups' ? snakeGroups(setup.participants, setup.settings.groupCount) : [setup.participants];
  const f = groups.flatMap((g) => roundRobinSchedule(g)).find((x) => (x.home.id === a && x.away.id === b) || (x.home.id === b && x.away.id === a));
  if (!f) throw new InvalidResultError('there is no match between those two');
  return { key: `${f.home.id}:${f.away.id}`, flipped: f.home.id === b };
}

/**
 * Records, corrects or (with null) clears one result and returns the tournament that follows, with
 * the key and score as they should be stored. Refuses a change that would hand a match already
 * played to different entrants, so a correction can never quietly rewrite a later round.
 */
export function record(setup: TournamentSetup, recorded: Recorded, matchKey: string, result: MatchResult | null): { key: string; result: MatchResult | null; tournament: TournamentData } {
  const league = (setup.format === 'roundRobin' || setup.format === 'groups') && matchKey.includes(':');
  let key = matchKey;
  if (league) {
    const f = fixtureKey(setup, matchKey);
    key = f.key;
    if (result) checkSeries(setup, result, false);
    if (result && f.flipped) result = { home: result.away, away: result.home };
  }
  const before = assemble(setup, recorded);
  const next: Record<string, MatchResult> = { ...recorded };
  if (result) {
    if (setup.format === 'swiss') {
      if (result.retired || result.walkover) checkSeries(setup, result, false);
      if (result.home === 1 && result.away === 1 && setup.sport && !sportOf(setup).allowsDraw) throw new InvalidResultError(`a ${sportOf(setup).name.toLowerCase()} match cannot end level`);
    } else checkSeries(setup, result, !league);
    next[key] = result;
  } else {
    if (!next[key]) throw new InvalidResultError('there is no result to clear');
    delete next[key];
  }

  let tournament: TournamentData;
  try {
    tournament = assemble(setup, next);
  } catch (e) {
    // The old results fitted. If they no longer do without this change being a new match, a later one depends on it.
    if (recorded[key] && e instanceof Error && fits(setup, recorded, key, result)) throw new InvalidResultError(LATER);
    throw e;
  }
  const was = lineups(before);
  const now = lineups(tournament);
  for (const [id, pair] of was) if (id !== key && now.get(id) !== pair) throw new InvalidResultError(LATER);
  return { key, result, tournament };
}

/** True when the score itself is fine and only other recorded matches stand in the way. */
function fits(setup: TournamentSetup, recorded: Recorded, key: string, result: MatchResult | null): boolean {
  if (!result) return true;
  if (setup.format === 'swiss') return result.home + result.away > 0;
  return !(result.home === result.away && !result.penalties && !result.retired && !key.includes(':'));
}
