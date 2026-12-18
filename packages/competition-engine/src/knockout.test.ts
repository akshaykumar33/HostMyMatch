import { describe, expect, it } from 'vitest';
import * as fc from 'fast-check';
import worldCup from '../../../data/real-competitions/fifa-world-cup-2022-knockout.json' with { type: 'json' };
import {
  drawFromSeeds,
  InvalidResultError,
  matchId,
  resolveKnockout,
  roundName,
  seedOrder,
  winningSide,
  type MatchResult,
  type Participant,
} from './knockout.ts';

const people = (n: number): Participant[] =>
  Array.from({ length: n }, (_, i) => ({ id: `p${i + 1}`, name: `Seed ${i + 1}` }));

describe('seedOrder', () => {
  it('produces the standard order for 8 and 16', () => {
    expect(seedOrder(8)).toEqual([1, 8, 4, 5, 2, 7, 3, 6]);
    expect(seedOrder(16)).toEqual([1, 16, 8, 9, 4, 13, 5, 12, 2, 15, 7, 10, 3, 14, 6, 11]);
  });

  it('rejects sizes that are not powers of two', () => {
    expect(() => seedOrder(12)).toThrow(RangeError);
  });
});

describe('byes', () => {
  it('13 entrants: 16 slots, the top 3 seeds get byes, and nobody else does', () => {
    const state = resolveKnockout(drawFromSeeds(people(13)));
    const byes = state.rounds[0]!.filter((m) => m.status === 'bye');
    expect(byes.map((m) => m.winner?.id).sort()).toEqual(['p1', 'p2', 'p3']);
    expect(state.rounds[1]!.every((m) => m.status !== 'bye')).toBe(true);
  });

  it('a bye cannot carry a result', () => {
    const draw = drawFromSeeds(people(3));
    expect(() => resolveKnockout(draw, { R1M1: { home: 1, away: 0 } })).toThrow(InvalidResultError);
  });
});

describe('results', () => {
  it('a level score needs a shoot-out, and a level shoot-out is invalid', () => {
    expect(() => winningSide({ home: 1, away: 1 })).toThrow(InvalidResultError);
    expect(() => winningSide({ home: 1, away: 1, penalties: { home: 3, away: 3 } })).toThrow(InvalidResultError);
    expect(winningSide({ home: 1, away: 1, penalties: { home: 2, away: 4 } })).toBe('away');
  });

  it('rejects a result for a match whose opponents are not known yet', () => {
    expect(() => resolveKnockout(drawFromSeeds(people(8)), { R2M1: { home: 1, away: 0 } })).toThrow(InvalidResultError);
  });

  it('rejects results for matches that do not exist', () => {
    expect(() => resolveKnockout(drawFromSeeds(people(4)), { R9M1: { home: 1, away: 0 } })).toThrow(/unknown match/);
  });

  it('rejects a draw that contains the same participant twice', () => {
    const [a, b] = people(2) as [Participant, Participant];
    expect(() => resolveKnockout([a, b, a, null])).toThrow(/twice/);
  });
});

describe('replaying the real 2022 World Cup knockout stage', () => {
  const byId = new Map(worldCup.participants.map((p) => [p.id, p as Participant]));
  const draw = worldCup.draw.map((id) => byId.get(id)!);
  const results = worldCup.matches as Record<string, MatchResult>;
  const state = resolveKnockout(draw, results);

  it('crowns Argentina', () => {
    expect(state.champion?.name).toBe('Argentina');
  });

  it('produces the real quarter-finalists, semi-finalists and finalists', () => {
    const names = (round: number) => state.rounds[round]!.flatMap((m) => [m.home?.id, m.away?.id]);
    expect(names(1)).toEqual(['NED', 'ARG', 'CRO', 'BRA', 'ENG', 'FRA', 'MAR', 'POR']);
    expect(names(2)).toEqual(['ARG', 'CRO', 'FRA', 'MAR']);
    expect(names(3)).toEqual(['ARG', 'FRA']);
  });

  it('every match is complete', () => {
    expect(state.rounds.flat().every((m) => m.status === 'complete')).toBe(true);
  });
});

describe('roundName', () => {
  it('names rounds from the end', () => {
    expect([1, 2, 3, 4].map((r) => roundName(r, 4))).toEqual(['Round of 16', 'Quarter-finals', 'Semi-finals', 'Final']);
  });
});

// ---------- properties ----------

/** Plays every ready match with a random but valid result until the bracket is finished. */
function playOut(n: number, pick: (id: string) => boolean) {
  const draw = drawFromSeeds(people(n));
  const results: Record<string, MatchResult> = {};
  for (;;) {
    const state = resolveKnockout(draw, results);
    const ready = state.rounds.flat().filter((m) => m.status === 'ready');
    if (ready.length === 0) return { draw, state };
    for (const m of ready) results[m.id] = pick(m.id) ? { home: 2, away: 1 } : { home: 0, away: 0, penalties: { home: 3, away: 5 } };
  }
}

describe('invariants (property-based)', () => {
  const sizes = fc.integer({ min: 2, max: 64 });
  const coin = fc.func(fc.boolean());

  it('every entrant appears exactly once in round one', () => {
    fc.assert(fc.property(sizes, (n) => {
      const ids = drawFromSeeds(people(n)).filter(Boolean).map((p) => p!.id);
      return ids.length === n && new Set(ids).size === n;
    }), { numRuns: 200 });
  });

  it('a fully played bracket has exactly one champion, who never lost', () => {
    fc.assert(fc.property(sizes, coin, (n, pick) => {
      const { state } = playOut(n, pick);
      const champ = state.champion;
      if (!champ) return false;
      const losers = state.rounds.flat()
        .filter((m) => m.status === 'complete')
        .map((m) => (m.winner?.id === m.home?.id ? m.away?.id : m.home?.id));
      return !losers.includes(champ.id);
    }), { numRuns: 300 });
  });

  it('everyone except the champion is eliminated exactly once', () => {
    fc.assert(fc.property(sizes, coin, (n, pick) => {
      const { state } = playOut(n, pick);
      const losers = state.rounds.flat()
        .filter((m) => m.status === 'complete')
        .map((m) => (m.winner?.id === m.home?.id ? m.away?.id : m.home?.id));
      return losers.length === n - 1 && new Set(losers).size === n - 1;
    }), { numRuns: 300 });
  });

  it('is deterministic: the same draw and results give the same state', () => {
    fc.assert(fc.property(sizes, coin, (n, pick) => {
      const { draw } = playOut(n, pick);
      const results: Record<string, MatchResult> = {};
      let state = resolveKnockout(draw, results);
      for (const m of state.rounds.flat()) if (m.status === 'ready') results[m.id] = { home: 1, away: 0 };
      state = resolveKnockout(draw, results);
      return JSON.stringify(state) === JSON.stringify(resolveKnockout(draw, { ...results }));
    }), { numRuns: 100 });
  });

  it('match ids are unique and follow R{round}M{n}', () => {
    fc.assert(fc.property(sizes, (n) => {
      const ms = resolveKnockout(drawFromSeeds(people(n))).rounds.flat();
      return new Set(ms.map((m) => m.id)).size === ms.length && ms.every((m) => m.id === matchId(m.round, m.index));
    }), { numRuns: 100 });
  });
});
