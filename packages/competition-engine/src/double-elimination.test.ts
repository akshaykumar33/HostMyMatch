import { describe, expect, it } from 'vitest';
import * as fc from 'fast-check';
import { drawFromSeeds, InvalidResultError, type KnockoutMatch, type MatchResult, type Participant } from './knockout.ts';
import { resolveDoubleElimination, type DoubleEliminationState } from './double-elimination.ts';

const people = (n: number): Participant[] => Array.from({ length: n }, (_, i) => ({ id: `p${i + 1}`, name: `Seed ${i + 1}` }));
const all = (s: DoubleEliminationState) => [...s.winners.flat(), ...s.losers.flat(), ...s.grandFinal];
const loserId = (m: KnockoutMatch) => (m.winner?.id === m.home?.id ? m.away?.id : m.home?.id);

/** Plays every ready match (home wins when pick says so) until nothing is left to play. */
function playOut(n: number, pick: (id: string) => boolean, reset = true) {
  const draw = drawFromSeeds(people(n));
  const results: Record<string, MatchResult> = {};
  for (let guard = 0; guard < 500; guard++) {
    const state = resolveDoubleElimination(draw, results, { grandFinalReset: reset });
    const ready = all(state).filter((m) => m.status === 'ready');
    if (ready.length === 0) return state;
    for (const m of ready) results[m.id] = pick(m.id) ? { home: 1, away: 0 } : { home: 0, away: 2 };
  }
  throw new Error('did not finish');
}

describe('double elimination, 4 teams by hand', () => {
  const [a, b, c, d] = people(4) as [Participant, Participant, Participant, Participant];
  const draw = drawFromSeeds([a, b, c, d]); // W1: a v d, b v c

  it('losers drop into the losers bracket and meet the winners-bracket final loser', () => {
    const s = resolveDoubleElimination(draw, {
      W1M1: { home: 1, away: 0 }, // a beats d
      W1M2: { home: 1, away: 0 }, // b beats c
      W2M1: { home: 1, away: 0 }, // a beats b
      L1M1: { home: 1, away: 0 }, // d v c: d wins
    });
    expect(s.losers[0]![0]!.home?.id).toBe(d.id);
    expect(s.losers[0]![0]!.away?.id).toBe(c.id);
    expect(s.losers[1]![0]!.status).toBe('ready');
    expect([s.losers[1]![0]!.home?.id, s.losers[1]![0]!.away?.id].sort()).toEqual([b.id, d.id].sort());
  });

  it('a losers-bracket champion winning the grand final forces a reset', () => {
    const base = { W1M1: { home: 1, away: 0 }, W1M2: { home: 1, away: 0 }, W2M1: { home: 1, away: 0 }, L1M1: { home: 1, away: 0 }, L2M1: { home: 0, away: 1 } };
    const afterGf1 = resolveDoubleElimination(draw, { ...base, GF1: { home: 0, away: 1 } });
    expect(afterGf1.grandFinal).toHaveLength(2);
    expect(afterGf1.champion).toBeNull();
    const done = resolveDoubleElimination(draw, { ...base, GF1: { home: 0, away: 1 }, GF2: { home: 2, away: 1 } });
    expect(done.champion?.id).toBe(a.id);
  });

  it('rejects a reset result when no reset was played', () => {
    expect(() => resolveDoubleElimination(draw, { GF2: { home: 1, away: 0 } })).toThrow(InvalidResultError);
  });
});

describe('invariants (property-based)', () => {
  const sizes = fc.integer({ min: 2, max: 32 });
  const coin = fc.func(fc.boolean());

  it('a finished tournament has a champion who lost at most once; everyone else lost exactly twice', () => {
    fc.assert(fc.property(sizes, coin, (n, pick) => {
      const s = playOut(n, pick);
      if (!s.champion) return false;
      const losses = new Map<string, number>();
      for (const m of all(s)) if (m.status === 'complete') losses.set(loserId(m)!, (losses.get(loserId(m)!) ?? 0) + 1);
      if ((losses.get(s.champion.id) ?? 0) > 1) return false;
      return people(n).every((p) => p.id === s.champion!.id || losses.get(p.id) === 2);
    }), { numRuns: 300 });
  });

  it('plays exactly 2n-2 matches, or 2n-1 when the grand final resets', () => {
    fc.assert(fc.property(sizes, coin, (n, pick) => {
      const s = playOut(n, pick);
      const played = all(s).filter((m) => m.status === 'complete').length;
      return played === 2 * n - 2 + (s.grandFinal.length === 2 ? 1 : 0);
    }), { numRuns: 300 });
  });

  it('without the reset option, the grand final is always one match', () => {
    fc.assert(fc.property(sizes, coin, (n, pick) => playOut(n, pick, false).grandFinal.length === 1), { numRuns: 100 });
  });
});
