import { describe, expect, it } from 'vitest';
import { SPORTS, sportById, validateSportResult, InvalidSportResultError } from './sports.ts';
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

  it('chess accepts only win, draw or loss, with Armageddon in a knockout', () => {
    expect(v('chess', { home: 1, away: 0 }, false)).not.toThrow();
    expect(v('chess', { home: 1, away: 1 }, false)).not.toThrow();
    expect(v('chess', { home: 2, away: 0 }, false)).toThrow(/win, a draw or a loss/);
    expect(v('chess', { home: 1, away: 1 }, true)).toThrow(/armageddon/);
    expect(v('chess', { home: 1, away: 1, penalties: { home: 1, away: 0 } }, true)).not.toThrow();
  });

  it('rejects negative and fractional scores', () => {
    expect(v('football', { home: -1, away: 0 }, false)).toThrow(/whole numbers/);
    expect(v('football', { home: 1.5, away: 0 }, false)).toThrow(/whole numbers/);
  });
});
