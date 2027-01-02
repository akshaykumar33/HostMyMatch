import { describe, expect, it } from 'vitest';
import paris from '../../../data/real-competitions/paris-2024-badminton.json' with { type: 'json' };
import { matchId, resolveKnockout, winningSide, type MatchResult, type Participant } from './knockout.ts';

type Played = MatchResult & { games: number[][] };

const MEDALS: Record<string, [string, string]> = {
  'mens-singles': ['Viktor Axelsen', 'Kunlavut Vitidsarn'],
  'womens-singles': ['An Se-young', 'He Bingjiao'],
  'mens-doubles': ['Lee Yang / Wang Chi-lin', 'Liang Weikeng / Wang Chang'],
  'womens-doubles': ['Chen Qingchen / Jia Yifan', 'Liu Shengshu / Tan Ning'],
  'mixed-doubles': ['Zheng Siwei / Huang Yaqiong', 'Kim Won-ho / Jeong Na-eun'],
};

describe('a retirement', () => {
  it('sends the other side through, whatever the score was', () => {
    expect(winningSide({ home: 1, away: 0, retired: 'home' })).toBe('away');
    expect(winningSide({ home: 0, away: 0, retired: 'away' })).toBe('home');
  });
  it('still needs real scores', () => {
    expect(() => winningSide({ home: -1, away: 0, retired: 'home' })).toThrow();
  });
});

describe('Paris 2024 badminton', () => {
  it.each(paris.events.map((e) => [e.slug, e] as const))('%s replays to the real finalists', (slug, e) => {
    const byId = new Map<string, Participant>(e.participants.map((p) => [p.id, p]));
    const state = resolveKnockout(e.draw.map((id) => (id ? byId.get(id)! : null)), e.matches as unknown as Record<string, MatchResult>);
    const final = state.rounds.at(-1)![0]!;
    const loser = final.winner === final.home ? final.away : final.home;
    expect([state.champion?.name, loser?.name]).toEqual(MEDALS[slug]);
    expect(state.rounds.flat().every((m) => m.status === 'complete' || m.status === 'bye')).toBe(true);
  });

  it('counts the games won from the points of each finished game', () => {
    for (const e of paris.events) for (const [id, m] of Object.entries(e.matches as unknown as Record<string, Played>)) {
      const done = m.retired ? m.games.slice(0, -1) : m.games;
      expect([done.filter(([h, a]) => h! > a!).length, done.filter(([h, a]) => a! > h!).length], `${e.slug} ${id}`).toEqual([m.home, m.away]);
      if (!m.retired) expect(Math.max(m.home, m.away)).toBe(2);
    }
  });

  it('puts He Bingjiao in the final after Carolina Marín retired while leading', () => {
    const e = paris.events.find((x) => x.slug === 'womens-singles')!;
    const byId = new Map<string, Participant>(e.participants.map((p) => [p.id, p]));
    const state = resolveKnockout(e.draw.map((id) => (id ? byId.get(id)! : null)), e.matches as unknown as Record<string, MatchResult>);
    const semi = state.rounds.flat().find((m) => m.id === matchId(3, 1))!;
    expect(semi.home?.name).toBe('Carolina Marín');
    expect(semi.winner?.name).toBe('He Bingjiao');
  });
});
