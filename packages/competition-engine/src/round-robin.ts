// Round robin: every participant meets every other participant once.
//
// Fixtures come from the circle method, and standings are derived from the participants plus
// the log of confirmed results, so a corrected result re-ranks the table exactly. Tie-breakers
// are an ordered list chosen per competition, because sports disagree on them: FIFA groups use
// goal difference before head-to-head, many leagues do the reverse.

import type { Participant } from './knockout.ts';

export interface Fixture {
  id: string;
  /** 1-based. */
  round: number;
  home: Participant;
  away: Participant;
}

export interface RoundRobinResult {
  home: string; // participant id
  away: string; // participant id
  homeScore: number;
  awayScore: number;
}

export interface PointsRule {
  win: number;
  draw: number;
  loss: number;
}

export type TieBreaker =
  | 'points'
  | 'scoreDifference'
  | 'scoreFor'
  | 'headToHeadPoints'
  | 'headToHeadScoreDifference'
  | 'wins';

export interface StandingRow {
  participant: Participant;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  scoreFor: number;
  scoreAgainst: number;
  scoreDifference: number;
  points: number;
  /** 1-based position. Rows still level after every tie-breaker share a position. */
  position: number;
  /** True when this row is level with another on every tie-breaker (decided by lots, if needed). */
  tied: boolean;
}

export class InvalidFixtureError extends Error {}

export const FIFA_GROUP_TIEBREAKERS: TieBreaker[] = ['points', 'scoreDifference', 'scoreFor', 'headToHeadPoints', 'headToHeadScoreDifference'];
export const LEAGUE_TIEBREAKERS: TieBreaker[] = ['points', 'headToHeadPoints', 'scoreDifference', 'scoreFor'];
export const THREE_POINTS: PointsRule = { win: 3, draw: 1, loss: 0 };

/**
 * Circle method: fix the first participant, rotate the rest one place each round. With an odd
 * count a bye is added, so each round one participant rests. n participants give n-1 rounds
 * (n even) or n rounds (n odd), and every pair meets exactly once. Home and away alternate for
 * the fixed participant so nobody is always home.
 */
export function roundRobinSchedule(participants: readonly Participant[]): Fixture[] {
  if (participants.length < 2) throw new RangeError('a round robin needs at least two participants');
  const ids = participants.map((p) => p.id);
  if (new Set(ids).size !== ids.length) throw new RangeError('a participant appears twice');

  const slots: (Participant | null)[] = [...participants];
  if (slots.length % 2 === 1) slots.push(null);
  const n = slots.length;
  const fixtures: Fixture[] = [];

  for (let round = 1; round < n; round++) {
    let index = 0;
    for (let i = 0; i < n / 2; i++) {
      const a = slots[i] ?? null;
      const b = slots[n - 1 - i] ?? null;
      if (a === null || b === null) continue;
      const swap = i === 0 && round % 2 === 0;
      index += 1;
      fixtures.push({ id: `RR${round}M${index}`, round, home: swap ? b : a, away: swap ? a : b });
    }
    // rotate every slot except the first one place clockwise
    slots.splice(1, 0, slots.pop()!);
  }
  return fixtures;
}

/** Derives the table from confirmed results. Unknown participants and duplicate pairings are rejected. */
export function standings(
  participants: readonly Participant[],
  results: readonly RoundRobinResult[],
  options: { points?: PointsRule; tieBreakers?: readonly TieBreaker[] } = {},
): StandingRow[] {
  const points = options.points ?? THREE_POINTS;
  const tieBreakers = options.tieBreakers ?? LEAGUE_TIEBREAKERS;
  const byId = new Map(participants.map((p) => [p.id, p]));
  const seen = new Set<string>();

  for (const r of results) {
    if (!byId.has(r.home) || !byId.has(r.away)) throw new InvalidFixtureError(`unknown participant in ${r.home} v ${r.away}`);
    if (r.home === r.away) throw new InvalidFixtureError('a participant cannot play itself');
    for (const s of [r.homeScore, r.awayScore])
      if (!Number.isInteger(s) || s < 0) throw new InvalidFixtureError('scores must be non-negative integers');
    const pair = [r.home, r.away].sort().join('|');
    if (seen.has(pair)) throw new InvalidFixtureError(`${r.home} and ${r.away} already have a result`);
    seen.add(pair);
  }

  const table = tally(participants, results, points);
  const metric = (row: StandingRow, tb: TieBreaker, group: StandingRow[]): number => {
    switch (tb) {
      case 'points': return row.points;
      case 'scoreDifference': return row.scoreDifference;
      case 'scoreFor': return row.scoreFor;
      case 'wins': return row.won;
      case 'headToHeadPoints':
      case 'headToHeadScoreDifference': {
        const ids = new Set(group.map((g) => g.participant.id));
        const mini = results.filter((r) => ids.has(r.home) && ids.has(r.away));
        const sub = tally(group.map((g) => g.participant), mini, points).find((x) => x.participant.id === row.participant.id)!;
        return tb === 'headToHeadPoints' ? sub.points : sub.scoreDifference;
      }
    }
  };

  // Rank in tiers: each tie-breaker only splits a group still level on every earlier one, so
  // head-to-head is computed among exactly the participants tied at that point. What comes back
  // is a list of groups; a group of more than one is level on everything.
  const groups = rank(table, tieBreakers, metric);

  const ordered: StandingRow[] = [];
  for (const group of groups) {
    const position = ordered.length + 1;
    for (const row of [...group].sort((a, b) => a.participant.name.localeCompare(b.participant.name))) {
      ordered.push({ ...row, position, tied: group.length > 1 });
    }
  }
  return ordered;
}

function rank(
  rows: StandingRow[],
  tieBreakers: readonly TieBreaker[],
  metric: (row: StandingRow, tb: TieBreaker, group: StandingRow[]) => number,
): StandingRow[][] {
  if (rows.length <= 1 || tieBreakers.length === 0) return [rows];
  const [tb, ...rest] = tieBreakers as [TieBreaker, ...TieBreaker[]];
  const buckets = new Map<number, StandingRow[]>();
  for (const row of rows) {
    const value = metric(row, tb, rows);
    buckets.set(value, [...(buckets.get(value) ?? []), row]);
  }
  return [...buckets.entries()]
    .sort(([a], [b]) => b - a)
    .flatMap(([, group]) => rank(group, rest, metric));
}

function tally(participants: readonly Participant[], results: readonly RoundRobinResult[], points: PointsRule): StandingRow[] {
  const rows = new Map<string, StandingRow>(
    participants.map((p) => [p.id, {
      participant: p, played: 0, won: 0, drawn: 0, lost: 0, scoreFor: 0, scoreAgainst: 0,
      scoreDifference: 0, points: 0, position: 0, tied: false,
    }]),
  );
  for (const r of results) {
    const home = rows.get(r.home);
    const away = rows.get(r.away);
    if (!home || !away) continue;
    home.played += 1; away.played += 1;
    home.scoreFor += r.homeScore; home.scoreAgainst += r.awayScore;
    away.scoreFor += r.awayScore; away.scoreAgainst += r.homeScore;
    if (r.homeScore > r.awayScore) { home.won += 1; away.lost += 1; home.points += points.win; away.points += points.loss; }
    else if (r.homeScore < r.awayScore) { away.won += 1; home.lost += 1; away.points += points.win; home.points += points.loss; }
    else { home.drawn += 1; away.drawn += 1; home.points += points.draw; away.points += points.draw; }
  }
  for (const row of rows.values()) row.scoreDifference = row.scoreFor - row.scoreAgainst;
  return [...rows.values()];
}
