import { describe, expect, it } from 'vitest';
import { SPORTS, leagueBestOf, sportById, validateSportResult, InvalidSportResultError } from './sports.ts';
import type { MatchResult } from './knockout.ts';

describe('sport profiles', () => {
  it('every profile is internally consistent', () => {
    const ids = new Set<string>();
    for (const s of SPORTS) {
      expect(ids.has(s.id), s.id).toBe(false);
      ids.add(s.id);
      expect(s.bestOf, s.id).toContain(s.defaultBestOf);
      expect(s.bestOf.every((n) => n % 2 === 1), s.id).toBe(true);
      expect(s.tieBreakers[0], s.id).toBe('points');
      expect(s.recommendedFormats.length, s.id).toBeGreaterThan(0);
      expect(s.points.win, s.id).toBeGreaterThan(s.points.draw);
      if (s.entry.kind === 'series') expect(s.allowsDraw, s.id).toBe(false);
    }
  });

  it('side colours follow each sport, and are two different colours', () => {
    const sides = (id: string) => sportById(id).sides?.map((x) => x.name);
    expect(sides('karate')).toEqual(['Red', 'Blue']);
    expect(sides('judo')).toEqual(['White', 'Blue']);
    expect(sides('taekwondo')).toEqual(['Blue', 'Red']);
    expect(sides('boxing')).toEqual(['Red', 'Blue']);
    expect(sides('bjj')).toBeUndefined(); // set by the athletes' gis, not by the draw
    expect(sides('badminton')).toBeUndefined();
    for (const s of SPORTS) if (s.sides) expect(s.sides[0].colour, s.id).not.toBe(s.sides[1].colour);
  });

  it('unknown ids fall back to Other', () => {
    expect(sportById('quidditch').id).toBe('other');
    expect(sportById(undefined).id).toBe('other');
  });
});

describe('validateSportResult', () => {
  const v = (id: string, r: MatchResult, knockout: boolean, bestOf = sportById(id).defaultBestOf) =>
    () => validateSportResult(sportById(id), r, { knockout, bestOf });

  it('football: draws in a league, penalties decide a level knockout', () => {
    expect(v('football', { home: 1, away: 1 }, false)).not.toThrow();
    expect(v('football', { home: 1, away: 1 }, true)).toThrow(/penalty shoot-out/);
    expect(v('football', { home: 3, away: 3, penalties: { home: 2, away: 2 } }, true)).toThrow(/winner/);
    expect(v('football', { home: 3, away: 3, penalties: { home: 4, away: 2 } }, true)).not.toThrow();
  });

  it('cricket: a tied knockout needs a super over', () => {
    expect(v('cricket', { home: 160, away: 160 }, true)).toThrow(/super over/);
    expect(v('cricket', { home: 160, away: 160, penalties: { home: 11, away: 9 } }, true)).not.toThrow();
  });

  it('basketball games cannot end level, in a league or a knockout', () => {
    expect(v('basketball', { home: 90, away: 90 }, false)).toThrow(InvalidSportResultError);
    expect(v('basketball', { home: 90, away: 90 }, true)).toThrow(/cannot end level/);
  });

  it('tennis is validated as sets in a best-of series', () => {
    expect(v('tennis', { home: 2, away: 1 }, true)).not.toThrow();
    expect(v('tennis', { home: 2, away: 2 }, true)).toThrow(InvalidSportResultError);
    expect(v('tennis', { home: 3, away: 0 }, true)).toThrow(InvalidSportResultError);
    expect(v('tennis', { home: 1, away: 0 }, true, 4)).toThrow(/best of 4/);
  });

  it('every sport can record a league match at the length it is played', () => {
    for (const s of SPORTS) {
      const bestOf = leagueBestOf(s, s.defaultBestOf);
      expect(s.bestOf, s.id).toContain(bestOf);
      expect(v(s.id, { home: Math.ceil(bestOf / 2), away: 0 }, false, bestOf), s.id).not.toThrow();
    }
  });

  it('volleyball and table tennis leagues are played over sets, other sports as before', () => {
    expect(leagueBestOf(sportById('volleyball'), 3)).toBe(3);
    expect(leagueBestOf(sportById('volleyball'), 1)).toBe(5); // not a length it plays: its usual one
    expect(leagueBestOf(sportById('tennis'), 3)).toBe(1);
    expect(v('volleyball', { home: 3, away: 1 }, false)).not.toThrow();
    expect(v('volleyball', { home: 2, away: 1 }, false)).toThrow(/best-of-5/);
    expect(v('table-tennis', { home: 2, away: 2 }, false)).toThrow(InvalidSportResultError);
  });

  it('chess accepts only win, draw or loss, with Armageddon in a knockout', () => {
    expect(v('chess', { home: 1, away: 0 }, false)).not.toThrow();
    expect(v('chess', { home: 1, away: 1 }, false)).not.toThrow();
    expect(v('chess', { home: 2, away: 0 }, false)).toThrow(/win, a draw or a loss/);
    expect(v('chess', { home: 1, away: 1 }, true)).toThrow(/armageddon/);
    expect(v('chess', { home: 1, away: 1, penalties: { home: 1, away: 0 } }, true)).not.toThrow();
  });

  it('karate and BJJ: a level knockout bout needs the officials to decide it', () => {
    expect(v('karate', { home: 3, away: 1 }, true)).not.toThrow();
    expect(v('karate', { home: 0, away: 0 }, true)).toThrow(/judges' decision/);
    expect(v('karate', { home: 0, away: 0, penalties: { home: 3, away: 2 } }, true)).not.toThrow();
    expect(v('bjj', { home: 2, away: 2 }, true)).toThrow(/referee decision/);
    expect(v('bjj', { home: 2, away: 2 }, false)).toThrow(/cannot end level/);
  });

  it('taekwondo is validated as rounds in a best of three', () => {
    expect(v('taekwondo', { home: 2, away: 1 }, true)).not.toThrow();
    expect(v('taekwondo', { home: 1, away: 1 }, true)).toThrow(InvalidSportResultError);
  });

  it('judo and boxing record who won, and never a draw', () => {
    for (const id of ['judo', 'boxing']) {
      expect(v(id, { home: 1, away: 0 }, true), id).not.toThrow();
      expect(v(id, { home: 1, away: 1 }, true), id).toThrow(InvalidSportResultError);
      expect(v(id, { home: 1, away: 1 }, false), id).toThrow(InvalidSportResultError);
      expect(v(id, { home: 10, away: 0 }, true), id).toThrow(/win or a loss/);
    }
  });

  it('rejects negative and fractional scores', () => {
    expect(v('football', { home: -1, away: 0 }, false)).toThrow(/whole numbers/);
    expect(v('football', { home: 1.5, away: 0 }, false)).toThrow(/whole numbers/);
  });
});
