// Plays an example tournament as far as it says, through the real engine: every score is checked by
// the sport's rules and every next match comes from the bracket or table. The same id always gives
// the same scores, so a test, the website and the database agree.
import {
  drawFromSeeds, groupsToKnockoutDraw, resolveDoubleElimination, resolveKnockout, roundRobinSchedule, snakeGroups,
  sportById, standings, swissPairings, validateSportResult,
  type KnockoutMatch, type MatchResult, type Participant, type RoundRobinResult, type SportProfile, type SwissResult,
} from '@hostmymatch/competition-engine';
import type { DemoSpec } from './tournaments.ts';

export interface Played {
  /** Knockout results by match id. */
  results: Record<string, MatchResult>;
  leagueResults: RoundRobinResult[];
  swiss: { rounds: SwissResult[][]; byes: string[][]; current: SwissResult[] };
}

/** Small seeded random number generator (mulberry32), started from the tournament's id. */
function dice(text: string) {
  let a = 0;
  for (const ch of text) a = (Math.imul(a, 31) + ch.charCodeAt(0)) | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A usual score range for the sport: [loser from, loser to, most the winner adds]. */
const RANGE: Record<string, [number, number, number]> = {
  football: [0, 2, 3], hockey: [0, 2, 3], cricket: [118, 172, 34], kabaddi: [21, 34, 14], basketball: [58, 84, 19], karate: [0, 5, 5], bjj: [0, 4, 7],
};

export function play(spec: DemoSpec, participants: readonly Participant[]): Played {
  const sport = sportById(spec.sport);
  const roll = dice(spec.id);
  const int = (lo: number, hi: number) => lo + Math.floor(roll() * (hi - lo + 1));
  const rank = new Map(participants.map((p, i) => [p.id, i]));
  const bestOf = spec.bestOf ?? 1;
  const out: Played = { results: {}, leagueResults: [], swiss: { rounds: [], byes: [], current: [] } };

  /** The better seed usually wins. */
  const homeWins = (h: Participant, a: Participant) => roll() < (rank.get(h.id)! < rank.get(a.id)! ? 0.68 : 0.32);

  const score = (h: Participant, a: Participant, knockout: boolean): MatchResult => {
    const r = oneScore(sport, homeWins(h, a), knockout);
    validateSportResult(sport, r, { knockout, bestOf: knockout ? bestOf : 1 });
    return r;
  };
  const oneScore = (s: SportProfile, home: boolean, knockout: boolean): MatchResult => {
    const sides = (win: number, lose: number): MatchResult => (home ? { home: win, away: lose } : { home: lose, away: win });
    if (s.entry.kind === 'outcome') return !knockout && s.allowsDraw && roll() < 0.3 ? { home: 1, away: 1 } : sides(1, 0);
    // A league result of a set sport is one best-of-three match here.
    if (s.entry.kind === 'series') { const need = knockout ? Math.ceil(bestOf / 2) : 2; return sides(need, int(0, need - 1)); }
    const [lo, hi, margin] = RANGE[s.id] ?? [0, 3, 3];
    const lose = int(lo, hi);
    if (s.allowsDraw && hi < 10 && roll() < 0.2) {
      return knockout ? { home: lose, away: lose, penalties: home ? { home: 4, away: 2 } : { home: 3, away: 5 } } : { home: lose, away: lose };
    }
    return sides(lose + int(1, margin), lose);
  };

  /** Plays ready matches, first round first, until `limit` results exist or none is ready. */
  const playBracket = (matches: () => KnockoutMatch[], limit: number) => {
    while (Object.keys(out.results).length < limit) {
      const next = matches().find((m) => m.status === 'ready');
      if (!next) return;
      out.results[next.id] = score(next.home!, next.away!, true);
    }
  };
  const n = participants.length;
  const upTo = (total: number) => Math.round(total * spec.played);

  if (spec.format === 'single') {
    playBracket(() => resolveKnockout(drawFromSeeds(participants), out.results).rounds.flat(), upTo(n - 1));
  } else if (spec.format === 'double') {
    const all = () => { const d = resolveDoubleElimination(drawFromSeeds(participants), out.results); return [...d.winners.flat(), ...d.losers.flat(), ...d.grandFinal]; };
    playBracket(all, spec.played === 1 ? Infinity : upTo(2 * n - 2));
  } else if (spec.format === 'roundRobin') {
    const fixtures = roundRobinSchedule(participants);
    for (const f of fixtures.slice(0, upTo(fixtures.length))) out.leagueResults.push(league(f.home, f.away));
  } else if (spec.format === 'groups') {
    const groups = snakeGroups(participants, spec.groupCount!);
    const fixtures = groups.flatMap((g) => roundRobinSchedule(g)).sort((a, b) => a.round - b.round);
    const total = upTo(fixtures.length + groups.length * 2 - 1);
    for (const f of fixtures.slice(0, total)) out.leagueResults.push(league(f.home, f.away));
    if (total > fixtures.length) {
      const tables = groups.map((g) => {
        const ids = new Set(g.map((p) => p.id));
        return standings(g, out.leagueResults.filter((r) => ids.has(r.home)), { points: sport.points, tieBreakers: sport.tieBreakers });
      });
      playBracket(() => resolveKnockout(groupsToKnockoutDraw(tables, 2), out.results).rounds.flat(), total - fixtures.length);
    }
  } else {
    let left = upTo(spec.swissRounds! * Math.floor(n / 2));
    while (left > 0 && out.swiss.rounds.length < spec.swissRounds!) {
      const pairings = swissPairings(participants, out.swiss.rounds, out.swiss.byes)!;
      const games = pairings.filter((p) => p.away).slice(0, left).map((p): SwissResult => {
        const r = score(p.home, p.away!, false);
        return { home: p.home.id, away: p.away!.id, homePoints: r.home === r.away ? 0.5 : r.home > r.away ? 1 : 0 };
      });
      left -= games.length;
      if (games.length < Math.floor(n / 2)) { out.swiss.current = games; break; }
      out.swiss.rounds.push(games);
      out.swiss.byes.push(pairings.filter((p) => !p.away).map((p) => p.home.id));
    }
  }
  return out;

  function league(h: Participant, a: Participant): RoundRobinResult {
    const r = score(h, a, false);
    return { home: h.id, away: a.id, homeScore: r.home, awayScore: r.away };
  }
}
