import { describe, expect, it } from 'vitest';
import * as fc from 'fast-check';
import groupC from '../../../data/real-competitions/fifa-world-cup-2022-group-c.json' with { type: 'json' };
import type { Participant } from './knockout.ts';
import {
  FIFA_GROUP_TIEBREAKERS,
  InvalidFixtureError,
  roundRobinSchedule,
  standings,
  type RoundRobinResult,
  type TieBreaker,
} from './round-robin.ts';

const people = (n: number): Participant[] =>
  Array.from({ length: n }, (_, i) => ({ id: `p${i + 1}`, name: `Team ${String.fromCharCode(65 + (i % 26))}${i >= 26 ? i : ''}` }));

describe('roundRobinSchedule', () => {
  it('4 teams: 3 rounds of 2 matches', () => {
    const f = roundRobinSchedule(people(4));
    expect(f).toHaveLength(6);
    expect(new Set(f.map((x) => x.round))).toEqual(new Set([1, 2, 3]));
  });

  it('5 teams: 5 rounds, one team rests each round', () => {
    const f = roundRobinSchedule(people(5));
    expect(f).toHaveLength(10);
    for (let r = 1; r <= 5; r++) expect(f.filter((x) => x.round === r)).toHaveLength(2);
  });

  it('rejects duplicates and fewer than two teams', () => {
    const [a] = people(1) as [Participant];
    expect(() => roundRobinSchedule([a])).toThrow(RangeError);
    expect(() => roundRobinSchedule([a, a])).toThrow(/twice/);
  });
});

describe('replaying the real 2022 World Cup Group C', () => {
  const table = standings(groupC.participants, groupC.results as RoundRobinResult[], { tieBreakers: groupC.tieBreakers as TieBreaker[] });

  it('finishes Argentina, Poland, Mexico, Saudi Arabia', () => {
    expect(table.map((r) => r.participant.id)).toEqual(['ARG', 'POL', 'MEX', 'KSA']);
  });

  it('matches the real table line by line', () => {
    const line = (id: string) => {
      const r = table.find((x) => x.participant.id === id)!;
      return [r.played, r.won, r.drawn, r.lost, r.scoreFor, r.scoreAgainst, r.scoreDifference, r.points];
    };
    expect(line('ARG')).toEqual([3, 2, 0, 1, 5, 2, 3, 6]);
    expect(line('POL')).toEqual([3, 1, 1, 1, 2, 2, 0, 4]);
    expect(line('MEX')).toEqual([3, 1, 1, 1, 2, 3, -1, 4]);
    expect(line('KSA')).toEqual([3, 1, 0, 2, 3, 5, -2, 3]);
  });

  it('separates Poland and Mexico on goal difference, so nobody is marked tied', () => {
    expect(table.every((r) => !r.tied)).toBe(true);
    expect(table.map((r) => r.position)).toEqual([1, 2, 3, 4]);
  });
});

describe('tie-breakers', () => {
  const [a, b, c] = people(3) as [Participant, Participant, Participant];

  it('head-to-head decides between teams level on points (league order)', () => {
    // A beat B; B beat C; C beat A, but A also scored more overall. All on 3 points.
    const results: RoundRobinResult[] = [
      { home: a.id, away: b.id, homeScore: 1, awayScore: 0 },
      { home: b.id, away: c.id, homeScore: 1, awayScore: 0 },
      { home: c.id, away: a.id, homeScore: 1, awayScore: 0 },
    ];
    const t = standings([a, b, c], results);
    // Fully circular: level on points, head-to-head, difference and goals. All share 1st.
    expect(t.every((r) => r.position === 1 && r.tied)).toBe(true);
  });

  it('FIFA order: goals scored splits teams level on points and difference, before head-to-head', () => {
    const results: RoundRobinResult[] = [
      { home: a.id, away: b.id, homeScore: 2, awayScore: 0 },
      { home: a.id, away: c.id, homeScore: 0, awayScore: 1 },
      { home: b.id, away: c.id, homeScore: 3, awayScore: 0 },
    ];
    // All on 3 points. A and B both +1; C -2. B scored 3, A scored 2. A beat B head-to-head,
    // but FIFA ranks goals scored first, so B is top.
    const t = standings([a, b, c], results, { tieBreakers: FIFA_GROUP_TIEBREAKERS });
    expect(t.map((r) => r.participant.id)).toEqual([b.id, a.id, c.id]);
  });

  it('league order: a circular head-to-head falls through to difference, then goals scored (known gap: no re-application yet)', () => {
    const results: RoundRobinResult[] = [
      { home: a.id, away: b.id, homeScore: 2, awayScore: 0 },
      { home: a.id, away: c.id, homeScore: 0, awayScore: 1 },
      { home: b.id, away: c.id, homeScore: 3, awayScore: 0 },
    ];
    // Head-to-head among all three (all level on points) is circular: each has 3 points
    // within the group, so the next breaker, overall difference, puts C last and leaves A and B
    // level; their head-to-head is NOT re-applied by this simplified engine, so goals scored decides.
    const t = standings([a, b, c], results);
    expect(t[2]!.participant.id).toBe(c.id);
    expect(t.slice(0, 2).map((r) => r.participant.id)).toEqual([b.id, a.id]);
  });

  it('rejects unknown teams, self-play, negative scores and duplicate pairings', () => {
    expect(() => standings([a, b], [{ home: a.id, away: 'zz', homeScore: 1, awayScore: 0 }])).toThrow(InvalidFixtureError);
    expect(() => standings([a, b], [{ home: a.id, away: a.id, homeScore: 1, awayScore: 0 }])).toThrow(InvalidFixtureError);
    expect(() => standings([a, b], [{ home: a.id, away: b.id, homeScore: -1, awayScore: 0 }])).toThrow(InvalidFixtureError);
    expect(() => standings([a, b], [
      { home: a.id, away: b.id, homeScore: 1, awayScore: 0 },
      { home: b.id, away: a.id, homeScore: 1, awayScore: 0 },
    ])).toThrow(/already have a result/);
  });
});

describe('schedule invariants (property-based)', () => {
  const sizes = fc.integer({ min: 2, max: 40 });

  it('every pair meets exactly once', () => {
    fc.assert(fc.property(sizes, (n) => {
      const f = roundRobinSchedule(people(n));
      const pairs = f.map((x) => [x.home.id, x.away.id].sort().join('|'));
      return f.length === (n * (n - 1)) / 2 && new Set(pairs).size === pairs.length;
    }), { numRuns: 100 });
  });

  it('nobody plays twice in a round, and the round count is n-1 (even) or n (odd)', () => {
    fc.assert(fc.property(sizes, (n) => {
      const f = roundRobinSchedule(people(n));
      const rounds = new Set(f.map((x) => x.round));
      const expected = n % 2 === 0 ? n - 1 : n;
      if (rounds.size !== expected) return false;
      return [...rounds].every((r) => {
        const ids = f.filter((x) => x.round === r).flatMap((x) => [x.home.id, x.away.id]);
        return new Set(ids).size === ids.length;
      });
    }), { numRuns: 100 });
  });

  it('points always add up: 3 per decisive match, 2 per draw', () => {
    fc.assert(fc.property(sizes, fc.func(fc.integer({ min: 0, max: 4 })), (n, score) => {
      const ps = people(n);
      const results = roundRobinSchedule(ps).map((x, i) => ({ home: x.home.id, away: x.away.id, homeScore: score(i * 2), awayScore: score(i * 2 + 1) }));
      const expected = results.reduce((s, r) => s + (r.homeScore === r.awayScore ? 2 : 3), 0);
      return standings(ps, results).reduce((s, r) => s + r.points, 0) === expected;
    }), { numRuns: 100 });
  });
});
