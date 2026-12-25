// Double elimination: nobody is out until they lose twice.
//
// The winners bracket is an ordinary knockout (it reuses resolveKnockout). Losers drop into the
// losers bracket, which alternates two kinds of round: "drop-in" rounds, where survivors meet the
// players just knocked out of the winners bracket, and "cut" rounds, where survivors play each
// other. The winners-bracket champion meets the losers-bracket champion in the grand final; if
// the losers-bracket champion wins, both have lost once, so a reset match decides it.
//
// Everything is derived from the draw plus confirmed results, like the single-elimination engine.

import {
  InvalidResultError,
  resolveKnockout,
  winningSide,
  type KnockoutMatch,
  type MatchResult,
  type Participant,
} from './knockout.ts';

export interface DoubleEliminationState {
  winners: KnockoutMatch[][];
  losers: KnockoutMatch[][];
  /** GF1, plus GF2 (the reset) only when the losers-bracket champion won GF1. */
  grandFinal: KnockoutMatch[];
  champion: Participant | null;
}

/** A slot whose occupant is not known yet, as opposed to null: known to be empty. */
const PENDING = Symbol('pending');
type Slot = Participant | null | typeof PENDING;

export function resolveDoubleElimination(
  draw: readonly (Participant | null)[],
  results: Readonly<Record<string, MatchResult>> = {},
  options: { grandFinalReset?: boolean } = {},
): DoubleEliminationState {
  const reset = options.grandFinalReset ?? true;
  const known = new Set<string>();

  // ---- winners bracket: the single-elimination engine, with W-prefixed ids ----
  const wbResults: Record<string, MatchResult> = {};
  for (const [id, r] of Object.entries(results)) if (id.startsWith('W')) wbResults[`R${id.slice(1)}`] = r;
  const wb = resolveKnockout(draw, wbResults);
  const winners = wb.rounds.map((round) => round.map((m) => ({ ...m, id: `W${m.id.slice(1)}` })));
  winners.flat().forEach((m) => known.add(m.id));

  const loserOf = (m: KnockoutMatch): Slot => {
    if (m.status === 'bye') return null;
    if (m.status !== 'complete') return PENDING;
    return m.winner?.id === m.home?.id ? m.away : m.home;
  };

  // ---- losers bracket ----
  const k = winners.length;
  const losers: KnockoutMatch[][] = [];
  let lbChampion: Slot;

  if (k === 1) {
    lbChampion = loserOf(winners[0]![0]!);
  } else {
    let survivors: Slot[] = [];
    const lbRounds = 2 * (k - 1);
    for (let j = 1; j <= lbRounds; j++) {
      let entrants: Slot[];
      if (j === 1) {
        entrants = winners[0]!.map(loserOf);
      } else if (j % 2 === 0) {
        // drop-in: survivor i meets the loser of winners round j/2+1, match i
        // (reversed every other time, so early rematches are less likely)
        const dropped = winners[j / 2]!.map(loserOf);
        if ((j / 2) % 2 === 1) dropped.reverse();
        entrants = survivors.flatMap((s, i) => [s, dropped[i] ?? null]);
      } else {
        entrants = survivors;
      }
      const round: KnockoutMatch[] = [];
      for (let i = 0; i < entrants.length; i += 2) {
        const id = `L${j}M${i / 2 + 1}`;
        known.add(id);
        round.push(playSlots(id, j, i / 2, entrants[i]!, entrants[i + 1]!, results[id] ?? null));
      }
      losers.push(round);
      survivors = round.map((m) => slotOfWinner(m));
    }
    lbChampion = survivors[0] ?? null;
  }

  // ---- grand final ----
  const grandFinal: KnockoutMatch[] = [];
  let champion: Participant | null = null;
  const wbChampion: Slot = wb.champion ?? (winners.at(-1)![0]!.status === 'complete' ? null : PENDING);
  known.add('GF1');
  const gf1 = playSlots('GF1', 1, 0, wbChampion, lbChampion, results.GF1 ?? null);
  grandFinal.push(gf1);
  if (gf1.status === 'complete' || gf1.status === 'bye') {
    const lbWonGf1 = gf1.status === 'complete' && gf1.winner?.id === gf1.away?.id;
    if (lbWonGf1 && reset) {
      known.add('GF2');
      const gf2 = playSlots('GF2', 2, 0, gf1.home, gf1.away, results.GF2 ?? null);
      grandFinal.push(gf2);
      champion = gf2.status === 'complete' ? gf2.winner : null;
    } else {
      champion = gf1.winner;
    }
  }

  for (const id of Object.keys(results))
    if (!known.has(id)) throw new InvalidResultError(`result for unknown or not-yet-scheduled match ${id}`);

  return { winners, losers, grandFinal, champion };
}

function slotOfWinner(m: KnockoutMatch): Slot {
  if (m.status === 'complete' || m.status === 'bye') return m.winner;
  return PENDING;
}

function playSlots(id: string, round: number, index: number, a: Slot, b: Slot, result: MatchResult | null): KnockoutMatch {
  const home = a === PENDING ? null : a;
  const away = b === PENDING ? null : b;
  const base = { id, round, index, home, away };
  if (a === PENDING || b === PENDING) {
    if (result) throw new InvalidResultError(`${id} cannot have a result before both sides are known`);
    // one side known to be empty and the other already decided is still a walkover in waiting
    return { ...base, result: null, winner: null, status: 'waiting' };
  }
  if (a === null || b === null) {
    if (result) throw new InvalidResultError(`${id} is a walkover and cannot have a result`);
    return { ...base, result: null, winner: a ?? b, status: 'bye' };
  }
  if (!result) return { ...base, result: null, winner: null, status: 'ready' };
  return { ...base, result, winner: winningSide(result) === 'home' ? a : b, status: 'complete' };
}
