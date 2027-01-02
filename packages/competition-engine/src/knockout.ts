// Single-elimination brackets as pure functions.
//
// A bracket is fixed by its draw (the participant in each first-round slot). Everything else,
// who plays whom in later rounds, who advanced, who is champion, is derived from the draw plus
// the log of confirmed results. Deriving instead of storing keeps corrections and replays exact.

export type Side = 'home' | 'away';

export interface Participant {
  id: string;
  name: string;
  /** Short code for tight layouts, e.g. "ARG". */
  code?: string;
  /** Identity colour for crests and accents, as a CSS colour. */
  color?: string;
}

export interface MatchResult {
  home: number;
  away: number;
  /** Shoot-out score when the match was level after play. */
  penalties?: { home: number; away: number };
  /** The side that could not finish. The other side advances, whatever the score was by then. */
  retired?: Side;
  /** With `retired`: that side never started, so there is no score. */
  walkover?: true;
}

export type MatchStatus = 'waiting' | 'ready' | 'bye' | 'complete';

export interface KnockoutMatch {
  id: string;
  /** 1-based; round 1 is the first round played. */
  round: number;
  /** 0-based position within its round, top to bottom. */
  index: number;
  home: Participant | null;
  away: Participant | null;
  result: MatchResult | null;
  winner: Participant | null;
  status: MatchStatus;
}

export interface KnockoutState {
  rounds: KnockoutMatch[][];
  champion: Participant | null;
}

export class InvalidResultError extends Error {}

export const matchId = (round: number, index: number) => `R${round}M${index + 1}`;

const isPowerOfTwo = (n: number) => n >= 2 && (n & (n - 1)) === 0;

/**
 * Standard seeding order for a bracket of `size` slots: seed 1 and seed 2 can only meet in the
 * final, seeds 1–4 only in the semi-finals, and so on. size 8 → [1, 8, 4, 5, 2, 7, 3, 6].
 */
export function seedOrder(size: number): number[] {
  if (!isPowerOfTwo(size)) throw new RangeError(`bracket size must be a power of two, got ${size}`);
  let order = [1, 2];
  while (order.length < size) {
    const next = order.length * 2 + 1;
    order = order.flatMap((seed) => [seed, next - seed]);
  }
  return order;
}

/**
 * Places participants (already sorted best seed first) into first-round slots.
 * Missing seeds become byes, which by construction fall to the top seeds.
 */
export function drawFromSeeds(participants: readonly Participant[]): (Participant | null)[] {
  if (participants.length < 2) throw new RangeError('a bracket needs at least two participants');
  let size = 2;
  while (size < participants.length) size *= 2;
  return seedOrder(size).map((seed) => participants[seed - 1] ?? null);
}

/** Which side won. A retirement gives the match to the other side. Otherwise a level score needs a shoot-out; a level shoot-out is rejected. */
export function winningSide(result: MatchResult): Side {
  if (!Number.isInteger(result.home) || !Number.isInteger(result.away) || result.home < 0 || result.away < 0)
    throw new InvalidResultError('scores must be non-negative integers');
  if (result.retired) return result.retired === 'home' ? 'away' : 'home';
  if (result.home !== result.away) return result.home > result.away ? 'home' : 'away';
  const p = result.penalties;
  if (!p) throw new InvalidResultError('a knockout match level after play needs a penalty shoot-out');
  if (p.home === p.away) throw new InvalidResultError('a shoot-out cannot end level');
  return p.home > p.away ? 'home' : 'away';
}

/**
 * Derives the full bracket from the draw and the confirmed results, keyed by match id.
 * Results for matches whose participants are not yet known are rejected, so a stale or
 * out-of-order report can never advance the wrong team.
 */
export function resolveKnockout(
  draw: readonly (Participant | null)[],
  results: Readonly<Record<string, MatchResult>> = {},
): KnockoutState {
  if (!isPowerOfTwo(draw.length)) throw new RangeError(`draw size must be a power of two, got ${draw.length}`);
  const ids = draw.filter((p): p is Participant => p !== null).map((p) => p.id);
  if (new Set(ids).size !== ids.length) throw new RangeError('a participant appears twice in the draw');

  const rounds: KnockoutMatch[][] = [];
  let entrants: (Participant | null)[] = [...draw];
  let round = 1;
  const known = new Set<string>();

  while (entrants.length >= 2) {
    const matches: KnockoutMatch[] = [];
    for (let i = 0; i < entrants.length; i += 2) {
      const id = matchId(round, i / 2);
      known.add(id);
      const home = entrants[i] ?? null;
      const away = entrants[i + 1] ?? null;
      const result = results[id] ?? null;
      matches.push(play(id, round, i / 2, home, away, result, round === 1));
    }
    rounds.push(matches);
    entrants = matches.map((m) => m.winner);
    round += 1;
  }

  for (const id of Object.keys(results))
    if (!known.has(id)) throw new InvalidResultError(`result for unknown match ${id}`);

  return { rounds, champion: entrants[0] ?? null };
}

function play(
  id: string,
  round: number,
  index: number,
  home: Participant | null,
  away: Participant | null,
  result: MatchResult | null,
  firstRound: boolean,
): KnockoutMatch {
  const base = { id, round, index, home, away };
  // An empty first-round slot is a bye: the other side walks through. Later rounds
  // can only have empty slots because an earlier match is unfinished.
  if (firstRound && (home === null || away === null)) {
    if (result) throw new InvalidResultError(`${id} is a bye and cannot have a result`);
    return { ...base, result: null, winner: home ?? away, status: 'bye' };
  }
  if (home === null || away === null) {
    if (result) throw new InvalidResultError(`${id} cannot have a result before both sides are known`);
    return { ...base, result: null, winner: null, status: 'waiting' };
  }
  if (!result) return { ...base, result: null, winner: null, status: 'ready' };
  return { ...base, result, winner: winningSide(result) === 'home' ? home : away, status: 'complete' };
}

/** Human name for a round counted from the end: Final, Semi-finals, Quarter-finals, Round of 16… */
export function roundName(round: number, totalRounds: number): string {
  const fromEnd = totalRounds - round;
  if (fromEnd === 0) return 'Final';
  if (fromEnd === 1) return 'Semi-finals';
  if (fromEnd === 2) return 'Quarter-finals';
  return `Round of ${2 ** (fromEnd + 1)}`;
}
