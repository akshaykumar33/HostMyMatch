// Swiss system: a fixed number of rounds; each round pairs players on similar scores who have
// not met before. Nobody is eliminated, so a large field gets a fair ranking in few rounds.
//
// Pairing: sort by score (then Buchholz, then seed), and pair from the top with a backtracking
// search that forbids rematches. With an odd count, the lowest-ranked player who has not had a
// bye yet sits out and is credited a win. Standings use the same points and Buchholz (the sum of
// your opponents' scores), the common first Swiss tie-breaker.

import type { Participant } from './knockout.ts';
import { InvalidFixtureError } from './round-robin.ts';

export interface SwissPairing {
  id: string;
  round: number;
  home: Participant;
  away: Participant | null; // null: a bye
}

export interface SwissResult {
  home: string;
  away: string;
  /** 1 home win, 0 away win, 0.5 draw (chess-style). */
  homePoints: 1 | 0.5 | 0;
}

export interface SwissRow {
  participant: Participant;
  points: number;
  buchholz: number;
  byes: number;
  opponents: string[];
  position: number;
}

export function swissStandings(participants: readonly Participant[], rounds: readonly (readonly SwissResult[])[], byes: readonly string[][] = []): SwissRow[] {
  const rows = new Map<string, SwissRow>(participants.map((p) => [p.id, { participant: p, points: 0, buchholz: 0, byes: 0, opponents: [], position: 0 }]));
  rounds.forEach((round, r) => {
    for (const res of round) {
      const h = rows.get(res.home);
      const a = rows.get(res.away);
      if (!h || !a) throw new InvalidFixtureError(`unknown participant in ${res.home} v ${res.away}`);
      if (h.opponents.includes(a.participant.id)) throw new InvalidFixtureError(`${res.home} and ${res.away} met twice`);
      h.points += res.homePoints;
      a.points += 1 - res.homePoints;
      h.opponents.push(a.participant.id);
      a.opponents.push(h.participant.id);
    }
    for (const id of byes[r] ?? []) {
      const row = rows.get(id);
      if (!row) throw new InvalidFixtureError(`unknown participant ${id} on a bye`);
      row.points += 1;
      row.byes += 1;
    }
  });
  for (const row of rows.values()) row.buchholz = row.opponents.reduce((s, id) => s + (rows.get(id)?.points ?? 0), 0);
  const seed = new Map(participants.map((p, i) => [p.id, i]));
  const ordered = [...rows.values()].sort(
    (x, y) => y.points - x.points || y.buchholz - x.buchholz || seed.get(x.participant.id)! - seed.get(y.participant.id)!,
  );
  ordered.forEach((row, i) => (row.position = i + 1));
  return ordered;
}

/**
 * Pairs the next round. Returns null if no rematch-free pairing exists (possible only when the
 * round count is too high for the field; organizers should cap rounds at n-1).
 */
export function swissPairings(
  participants: readonly Participant[],
  rounds: readonly (readonly SwissResult[])[],
  byes: readonly string[][] = [],
): SwissPairing[] | null {
  if (participants.length < 2) throw new RangeError('Swiss needs at least two participants');
  const table = swissStandings(participants, rounds, byes);
  const round = rounds.length + 1;
  let pool = table;
  let bye: SwissRow | null = null;

  if (pool.length % 2 === 1) {
    // lowest-ranked player without a previous bye sits out
    for (let i = pool.length - 1; i >= 0; i--) {
      if (pool[i]!.byes === 0) { bye = pool[i]!; break; }
    }
    bye ??= pool[pool.length - 1]!;
    pool = pool.filter((r) => r !== bye);
  }

  const pairs = pair(pool);
  if (!pairs) return null;
  const out: SwissPairing[] = pairs.map(([a, b], i) => ({ id: `S${round}M${i + 1}`, round, home: a.participant, away: b.participant }));
  if (bye) out.push({ id: `S${round}BYE`, round, home: bye.participant, away: null });
  return out;
}

/** Backtracking: take the highest unpaired player and try opponents in ranking order. */
function pair(pool: SwissRow[]): [SwissRow, SwissRow][] | null {
  if (pool.length === 0) return [];
  const [first, ...rest] = pool as [SwissRow, ...SwissRow[]];
  for (let i = 0; i < rest.length; i++) {
    const opp = rest[i]!;
    if (first.opponents.includes(opp.participant.id)) continue;
    const remaining = rest.filter((_, j) => j !== i);
    const tail = pair(remaining);
    if (tail) return [[first, opp], ...tail];
  }
  return null;
}

/** Recommended Swiss round count: ceil(log2(n)) separates a single unbeaten winner. */
export const recommendedSwissRounds = (n: number) => Math.max(1, Math.ceil(Math.log2(n)));
