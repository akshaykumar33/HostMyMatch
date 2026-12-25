import { describe, expect, it } from 'vitest';
import * as fc from 'fast-check';
import type { Participant } from './knockout.ts';
import { InvalidResultError } from './knockout.ts';
import { recommendedSwissRounds, swissPairings, swissStandings, type SwissResult } from './swiss.ts';
import { assertBestOf, groupsToKnockoutDraw, snakeGroups } from './multi-stage.ts';
import type { StandingRow } from './round-robin.ts';

const people = (n: number): Participant[] => Array.from({ length: n }, (_, i) => ({ id: `p${i + 1}`, name: `Player ${i + 1}` }));

/** Plays `rounds` Swiss rounds with outcomes from `outcome`; returns everything that happened. */
function playSwiss(n: number, rounds: number, outcome: (k: number) => 0 | 1 | 2) {
  const ps = people(n);
  const results: SwissResult[][] = [];
  const byes: string[][] = [];
  const pairings = [];
  for (let r = 0; r < rounds; r++) {
    const p = swissPairings(ps, results, byes);
    if (!p) throw new Error(`no pairing in round ${r + 1}`);
    pairings.push(p);
    results.push(p.filter((x) => x.away).map((x, i) => ({ home: x.home.id, away: x.away!.id, homePoints: ([1, 0.5, 0] as const)[outcome(r * 100 + i)] })));
    byes.push(p.filter((x) => !x.away).map((x) => x.home.id));
  }
  return { ps, results, byes, pairings };
}

describe('Swiss', () => {
  it('round one pairs the top half against the bottom half by seed order, with one bye for odd fields', () => {
    const p = swissPairings(people(5), [])!;
    expect(p.filter((x) => x.away === null)).toHaveLength(1);
    expect(p.filter((x) => x.away === null)[0]!.home.id).toBe('p5');
  });

  it('players on equal scores meet in round two', () => {
    const ps = people(4);
    const r1: SwissResult[] = [{ home: 'p1', away: 'p2', homePoints: 1 }, { home: 'p3', away: 'p4', homePoints: 1 }];
    const p = swissPairings(ps, [r1])!;
    const pairs = p.map((x) => [x.home.id, x.away!.id].sort().join('-'));
    expect(pairs).toContain('p1-p3'); // both on 1 point
    expect(pairs).toContain('p2-p4'); // both on 0
  });

  it('rejects a rematch in the results', () => {
    const ps = people(2);
    expect(() => swissStandings(ps, [[{ home: 'p1', away: 'p2', homePoints: 1 }], [{ home: 'p2', away: 'p1', homePoints: 1 }]])).toThrow(/met twice/);
  });

  const sizes = fc.integer({ min: 4, max: 32 });
  const outcome = fc.func(fc.constantFrom(0 as const, 1 as const, 2 as const));

  it('over the recommended rounds: no rematches, nobody twice per round, at most one bye each', () => {
    fc.assert(fc.property(sizes, outcome, (n, o) => {
      const rounds = Math.min(recommendedSwissRounds(n), n - 1);
      const { pairings, byes } = playSwiss(n, rounds, o);
      const met = new Set<string>();
      for (const round of pairings) {
        const ids = round.flatMap((x) => (x.away ? [x.home.id, x.away.id] : [x.home.id]));
        if (new Set(ids).size !== ids.length || ids.length !== n) return false;
        for (const x of round) {
          if (!x.away) continue;
          const key = [x.home.id, x.away.id].sort().join('|');
          if (met.has(key)) return false;
          met.add(key);
        }
      }
      const byeCount = new Map<string, number>();
      byes.flat().forEach((id) => byeCount.set(id, (byeCount.get(id) ?? 0) + 1));
      return [...byeCount.values()].every((c) => c <= 1);
    }), { numRuns: 200 });
  });

  it('points add up: one per played game, plus one per bye', () => {
    fc.assert(fc.property(sizes, outcome, (n, o) => {
      const rounds = Math.min(recommendedSwissRounds(n), n - 1);
      const { ps, results, byes } = playSwiss(n, rounds, o);
      const total = swissStandings(ps, results, byes).reduce((s, r) => s + r.points, 0);
      return total === results.flat().length + byes.flat().length;
    }), { numRuns: 200 });
  });
});

describe('groups into knockout', () => {
  it('snake seeding spreads the top seeds across groups', () => {
    const g = snakeGroups(people(8), 4);
    expect(g.map((x) => x.map((p) => p.id))).toEqual([['p1', 'p8'], ['p2', 'p7'], ['p3', 'p6'], ['p4', 'p5']]);
  });

  it('crosses group winners with the other group runners-up, as in the real 2022 round of 16', () => {
    const row = (id: string) => ({ participant: { id, name: id } }) as StandingRow;
    // Real 2022 final tables, top two: A Netherlands, Senegal; B England, USA.
    const tables = [[row('NED'), row('SEN')], [row('ENG'), row('USA')]];
    const draw = groupsToKnockoutDraw(tables, 2).map((p) => p?.id);
    expect(draw).toEqual(['NED', 'USA', 'ENG', 'SEN']); // real ties: NED v USA, ENG v SEN
  });

  it('needs an even number of groups for two qualifiers', () => {
    const row = (id: string) => ({ participant: { id, name: id } }) as StandingRow;
    expect(() => groupsToKnockoutDraw([[row('a'), row('b')]], 2)).toThrow(RangeError);
  });
});

describe('best-of series', () => {
  it('accepts 2-0 and 2-1 in a Bo3, 3-2 in a Bo5', () => {
    expect(() => assertBestOf({ home: 2, away: 0 }, 3)).not.toThrow();
    expect(() => assertBestOf({ home: 1, away: 2 }, 3)).not.toThrow();
    expect(() => assertBestOf({ home: 3, away: 2 }, 5)).not.toThrow();
  });

  it('rejects impossible series scores and even best-of values', () => {
    expect(() => assertBestOf({ home: 3, away: 1 }, 3)).toThrow(InvalidResultError);
    expect(() => assertBestOf({ home: 1, away: 1 }, 3)).toThrow(InvalidResultError);
    expect(() => assertBestOf({ home: 2, away: 2 }, 3)).toThrow(InvalidResultError);
    expect(() => assertBestOf({ home: 2, away: 0 }, 4)).toThrow(RangeError);
  });
});
