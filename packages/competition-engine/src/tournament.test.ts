import { describe, expect, it } from 'vitest';
import * as fc from 'fast-check';
import type { MatchResult, Participant } from './knockout.ts';
import { assemble, champion, DEFAULT_SETTINGS, derive, matchTotal, progress, record, recordedOf, setupProblem, type Recorded, type TournamentData, type TournamentSetup } from './tournament.ts';

const people = (n: number): Participant[] => Array.from({ length: n }, (_, i) => ({ id: `p${i + 1}`, name: `Player ${i + 1}` }));
const setup = (format: TournamentSetup['format'], n: number, over: Partial<TournamentSetup['settings']> = {}, sport?: string): TournamentSetup =>
  ({ format, participants: people(n), settings: { ...DEFAULT_SETTINGS, ...over }, ...(sport ? { sport } : {}) });

/** Every match that can be played right now, by key. */
function open(t: TournamentData): string[] {
  const d = derive(t);
  const ready = (ms: { id: string; status: string }[]) => ms.filter((m) => m.status === 'ready').map((m) => m.id);
  const left = (fs: { home: Participant; away: Participant }[]) => fs.map((f) => `${f.home.id}:${f.away.id}`).filter((k) => !recordedOf(t)[k]);
  switch (d.kind) {
    case 'single': return ready(d.state.rounds.flat());
    case 'double': return ready([...d.state.winners.flat(), ...d.state.losers.flat(), ...d.state.grandFinal]);
    case 'roundRobin': return left(d.fixtures);
    case 'groups': return d.knockout ? ready(d.knockout.rounds.flat()) : left(d.groups.flatMap((g) => g.fixtures));
    case 'swiss': return (d.next ?? []).filter((p) => p.away).map((p) => `S${p.round}:${p.home.id}:${p.away!.id}`).filter((k) => !recordedOf(t)[k]);
  }
}

function playOn(s: TournamentSetup, recorded: Recorded, pick: () => boolean, limit = Infinity): Record<string, MatchResult> {
  let now = { ...recorded };
  for (let i = 0; i < limit; i++) {
    const [next] = open(assemble(s, now));
    if (!next) break;
    now = recordedOf(record(s, now, next, pick() ? { home: 1, away: 0 } : { home: 0, away: 1 }).tournament);
  }
  return now;
}

const coins = fc.array(fc.boolean(), { minLength: 60, maxLength: 60 });
const flips = (coin: boolean[]) => { let i = 0; return () => coin[i++ % coin.length]!; };

const SETUPS = [setup('single', 6), setup('double', 5), setup('roundRobin', 5), setup('groups', 9), setup('swiss', 7, { swissRounds: 3 })];

describe('recording results by match key', () => {
  it.each(SETUPS.map((s) => [s.format, s] as const))('%s: every format plays to a champion, one result at a time', (_, s) => {
    fc.assert(fc.property(coins, (coin) => {
      const all = playOn(s, {}, flips(coin));
      const t = assemble(s, all);
      expect(champion(t)).not.toBeNull();
      expect(recordedOf(t)).toEqual(all);
      const p = progress(t);
      // A double elimination ends one match early when nobody needs the second grand final.
      expect(p.total - p.played).toBeLessThanOrEqual(s.format === 'double' ? 1 : 0);
    }), { numRuns: 40 });
  });

  it.each(SETUPS.map((s) => [s.format, s] as const))('%s: no correction ever gives a played match to other entrants', (_, s) => {
    fc.assert(fc.property(coins, fc.nat(), fc.nat(), (coin, upTo, which) => {
      const some = playOn(s, {}, flips(coin), 1 + (upTo % matchTotal(s, s.participants.length)));
      const keys = Object.keys(some);
      const key = keys[which % keys.length]!;
      const who = (t: TournamentData) => {
        const d = derive(t);
        const ko = d.kind === 'single' ? d.state.rounds.flat() : d.kind === 'double' ? [...d.state.winners.flat(), ...d.state.losers.flat(), ...d.state.grandFinal] : d.kind === 'groups' ? (d.knockout?.rounds.flat() ?? []) : [];
        return Object.fromEntries(ko.filter((m) => some[m.id] && m.id !== key).map((m) => [m.id, `${m.home?.id} ${m.away?.id}`]));
      };
      const flip = { home: some[key]!.away, away: some[key]!.home };
      for (const change of [flip, null]) {
        let after: TournamentData;
        try { after = record(s, some, key, change).tournament; } catch (e) { expect((e as Error).message).toContain('Clear the later match first'); continue; }
        expect(who(after)).toEqual(who(assemble(s, some)));
        expect(Object.keys(recordedOf(after)).length).toBe(keys.length - (change ? 0 : 1));
      }
    }), { numRuns: 60 });
  });

  it('a first-round winner cannot change once the next round is played, until that is cleared', () => {
    const s = setup('single', 4);
    const played = { R1M1: { home: 2, away: 0 }, R1M2: { home: 1, away: 0 }, R2M1: { home: 3, away: 1 } };
    expect(() => record(s, played, 'R1M1', { home: 0, away: 2 })).toThrow('Clear the later match first');
    expect(() => record(s, played, 'R1M1', null)).toThrow('Clear the later match first');
    expect(record(s, played, 'R1M1', { home: 4, away: 0 }).tournament.results.R1M1).toEqual({ home: 4, away: 0 });
    const cleared = record(s, played, 'R2M1', null).tournament.results;
    expect(record(s, cleared, 'R1M1', { home: 0, away: 2 }).tournament.results.R1M1).toEqual({ home: 0, away: 2 });
  });

  it('keeps a league match under one key, whichever way round it is reported', () => {
    const s = setup('roundRobin', 3);
    const first = record(s, {}, 'p2:p1', { home: 3, away: 1 });
    const again = record(s, { [first.key]: first.result! }, 'p1:p2', { home: 0, away: 2 });
    expect(again.key).toBe(first.key);
    expect(again.tournament.leagueResults).toHaveLength(1);
  });

  it('refuses matches that do not exist', () => {
    expect(() => record(setup('roundRobin', 3), {}, 'p1:p9', { home: 1, away: 0 })).toThrow('no match between');
    expect(() => record(setup('groups', 8), {}, 'p1:p2', { home: 1, away: 0 })).toThrow('no match between');
    expect(() => record(setup('groups', 8), {}, 'R1M1', { home: 1, away: 0 })).toThrow('every group match');
    expect(() => record(setup('swiss', 4, { swissRounds: 2 }), {}, 'S2:p1:p2', { home: 1, away: 0 })).toThrow('current round');
    expect(() => record(setup('single', 4), {}, 'p1:p2', { home: 1, away: 0 })).toThrow('no match');
  });

  it('a Swiss match is a win, a draw or a loss, and a draw only where the sport has one', () => {
    const chess = setup('swiss', 4, { swissRounds: 2 }, 'chess');
    const [key] = open(assemble(chess, {}));
    expect(record(chess, {}, key!, { home: 1, away: 1 }).tournament.swiss.current).toHaveLength(1);
    expect(() => record(chess, {}, key!, { home: 3, away: 1 })).toThrow('a win, a draw or a loss');
    expect(() => record(setup('swiss', 4, { swissRounds: 2 }, 'badminton'), {}, key!, { home: 1, away: 1 })).toThrow('cannot end level');
  });
});

describe('setup', () => {
  it('explains what cannot be run', () => {
    const names = (n: number) => people(n).map((p) => p.name);
    expect(setupProblem(setup('single', 2), ['Ana', 'ana'])).toContain('same name');
    expect(setupProblem(setup('groups', 5, { groupCount: 3 }), names(5))).toContain('at least 6');
    expect(setupProblem(setup('groups', 9, { groupCount: 3 }), names(9))).toContain('even number');
    expect(setupProblem(setup('swiss', 4, { swissRounds: 4 }), names(4))).toContain('at most 3');
    expect(setupProblem(setup('groups', 8), names(8))).toBeNull();
  });
});

describe('matches that were not finished', () => {
  const s = setup('single', 4, { bestOf: 3 }, 'badminton');
  const go = (r: MatchResult, on = s, key = 'R1M1') => record(on, {}, key, r);

  it('sends the other side through, whatever the score was', () => {
    fc.assert(fc.property(fc.integer({ min: 0, max: 1 }), fc.integer({ min: 0, max: 1 }), fc.constantFrom('home' as const, 'away' as const), (home, away, retired) => {
      const d = derive(go({ home, away, retired }).tournament);
      if (d.kind !== 'single') throw new Error('unexpected');
      const m = d.state.rounds[0]![0]!;
      expect(m.winner).toEqual(retired === 'home' ? m.away : m.home);
    }));
  });
  it('refuses a score that had already decided the match', () => expect(() => go({ home: 2, away: 0, retired: 'away' })).toThrow(/already won/));
  it('refuses a walkover with a score, or without a side', () => {
    expect(() => go({ home: 1, away: 0, retired: 'away', walkover: true })).toThrow(/no score/);
    expect(() => go({ home: 0, away: 0, walkover: true })).toThrow(/which side/);
    expect(go({ home: 0, away: 0, retired: 'away', walkover: true }).result).toMatchObject({ walkover: true });
  });
  it('refuses them in leagues and Swiss rounds', () => {
    expect(() => go({ home: 1, away: 0, retired: 'away' }, setup('roundRobin', 3), 'p1:p2')).toThrow(/knockout/);
    const swiss = setup('swiss', 4, { swissRounds: 2 });
    expect(() => go({ home: 1, away: 0, retired: 'away' }, swiss, open(assemble(swiss, {}))[0])).toThrow(/knockout/);
  });
  it('explains that a later match stands in the way when a retirement is changed', () => {
    const semis = record(s, recordedOf(go({ home: 1, away: 1, retired: 'home' }).tournament), 'R1M2', { home: 2, away: 0 });
    const all = recordedOf(record(s, recordedOf(semis.tournament), 'R2M1', { home: 2, away: 1 }).tournament);
    expect(() => record(s, all, 'R1M1', { home: 1, away: 1, retired: 'away' })).toThrow(/later match/i);
  });
});
