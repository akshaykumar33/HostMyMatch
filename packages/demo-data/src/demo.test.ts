import { describe, expect, it } from 'vitest';
import { drawFromSeeds, resolveDoubleElimination, resolveKnockout, sportById } from '@hostmymatch/competition-engine';
import { CLUBS, PEOPLE, TOURNAMENTS, play } from './index.ts';

const entrants = (names: string[]) => names.map((name, i) => ({ id: `t${i + 1}`, name }));
const count = (p: ReturnType<typeof play>) => Object.keys(p.results).length + p.leagueResults.length + p.swiss.rounds.flat().length + p.swiss.current.length;

describe('example tournaments', () => {
  it('have unique ids, and every one belongs to exactly one club', () => {
    const ids = TOURNAMENTS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(CLUBS.flatMap((c) => c.tournaments).sort()).toEqual([...ids].sort());
  });

  for (const t of TOURNAMENTS) {
    it(`${t.id}: unique entrants, a known sport, and as much played as it says`, () => {
      expect(new Set(t.entrants).size).toBe(t.entrants.length);
      expect(sportById(t.sport).id).toBe(t.sport);
      const a = play(t, entrants(t.entrants)); // throws on any score the sport does not allow
      expect(play(t, entrants(t.entrants))).toEqual(a);
      if (t.played === 0) expect(count(a)).toBe(0);
      else expect(count(a)).toBeGreaterThan(0);
      if (t.played === 1 && t.format === 'single') expect(resolveKnockout(drawFromSeeds(entrants(t.entrants)), a.results).champion).not.toBeNull();
      if (t.played === 1 && t.format === 'double') expect(resolveDoubleElimination(drawFromSeeds(entrants(t.entrants)), a.results).champion).not.toBeNull();
    });
  }
});

describe('example people', () => {
  it('use only addresses that cannot exist, and clubs only list known people', () => {
    expect(PEOPLE.every((p) => p.email.endsWith('@example.test'))).toBe(true);
    expect(new Set(PEOPLE.map((p) => p.id)).size).toBe(PEOPLE.length);
    const known = new Set(PEOPLE.map((p) => p.email));
    for (const c of CLUBS) {
      expect(c.members.every((m) => known.has(m.email))).toBe(true);
      expect(c.members.filter((m) => m.role === 'owner')).toHaveLength(1);
    }
  });
});
