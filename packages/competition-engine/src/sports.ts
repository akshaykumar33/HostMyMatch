// Sport profiles (ADR 0008): every sport is data over one sport-agnostic engine.
// A profile says how a match is scored, whether it can be drawn, how a level knockout is
// decided, how league points and tie-breaks work, and what the sport calls things.

import type { MatchResult } from './knockout.ts';
import { assertBestOf } from './multi-stage.ts';
import type { PointsRule, TieBreaker } from './round-robin.ts';

export type SportFamily = 'team' | 'racket' | 'bat' | 'mind' | 'combat' | 'esports' | 'other';

/** How a knockout match that ends level is decided. */
export type KnockoutDecider =
  | { kind: 'shootout'; label: string } // penalties, super over, golden raid, Armageddon
  | { kind: 'none' }; // a level result is impossible (sets) or must be replayed

/** How a single result is entered. */
export type ResultEntry =
  | { kind: 'score'; unit: string } // goals, runs, points
  | { kind: 'series'; unit: string } // sets, games or maps won, validated against best-of
  | { kind: 'outcome' }; // win, draw or loss only (chess)

export type FormatId = 'single' | 'double' | 'roundRobin' | 'groups' | 'swiss';

/** The colour an athlete competes in. It identifies them, so it always travels with its name. */
export interface CompetitorSide {
  name: string;
  colour: 'red' | 'blue' | 'white';
}

export interface SportProfile {
  id: string;
  name: string;
  family: SportFamily;
  entry: ResultEntry;
  allowsDraw: boolean;
  decider: KnockoutDecider;
  points: PointsRule;
  tieBreakers: TieBreaker[];
  /** Allowed best-of values; [1] means one game decides a match. */
  bestOf: number[];
  defaultBestOf: number;
  recommendedFormats: FormatId[];
  terms: { table: string; match: string };
  /** Competitor colours by rule, first-drawn side first. Absent when the rules do not fix them. */
  sides?: readonly [CompetitorSide, CompetitorSide];
  /** Honest notes about what the profile does not model yet. */
  gaps?: string[];
}

const GOALS: TieBreaker[] = ['points', 'scoreDifference', 'scoreFor', 'headToHeadPoints', 'headToHeadScoreDifference'];
const H2H_FIRST: TieBreaker[] = ['points', 'headToHeadPoints', 'scoreDifference', 'scoreFor'];
const SETS: TieBreaker[] = ['points', 'headToHeadPoints', 'scoreDifference'];
const RED: CompetitorSide = { name: 'Red', colour: 'red' };
const BLUE: CompetitorSide = { name: 'Blue', colour: 'blue' };
const WHITE: CompetitorSide = { name: 'White', colour: 'white' };
const NO_REPECHAGE = 'Repechage and bronze bouts are not drawn yet.';
const T = (table: string, match: string) => ({ table, match });

export const SPORTS: readonly SportProfile[] = [
  { id: 'football', name: 'Football', family: 'team', entry: { kind: 'score', unit: 'Goals' }, allowsDraw: true,
    decider: { kind: 'shootout', label: 'Penalty shoot-out' }, points: { win: 3, draw: 1, loss: 0 }, tieBreakers: GOALS,
    bestOf: [1], defaultBestOf: 1, recommendedFormats: ['groups', 'roundRobin', 'single'], terms: T('Table', 'Match') },
  { id: 'cricket', name: 'Cricket', family: 'bat', entry: { kind: 'score', unit: 'Runs' }, allowsDraw: true,
    decider: { kind: 'shootout', label: 'Super over' }, points: { win: 2, draw: 1, loss: 0 }, tieBreakers: ['points', 'scoreDifference', 'headToHeadPoints'],
    bestOf: [1], defaultBestOf: 1, recommendedFormats: ['groups', 'roundRobin', 'single'], terms: T('Points table', 'Match'),
    gaps: ['Net run rate needs overs faced; run difference stands in until ball-by-ball scoring lands (R4).'] },
  { id: 'tennis', name: 'Tennis', family: 'racket', entry: { kind: 'series', unit: 'Sets' }, allowsDraw: false,
    decider: { kind: 'none' }, points: { win: 1, draw: 0, loss: 0 }, tieBreakers: SETS,
    bestOf: [1, 3, 5], defaultBestOf: 3, recommendedFormats: ['single', 'roundRobin'], terms: T('Standings', 'Match') },
  { id: 'badminton', name: 'Badminton', family: 'racket', entry: { kind: 'series', unit: 'Games' }, allowsDraw: false,
    decider: { kind: 'none' }, points: { win: 1, draw: 0, loss: 0 }, tieBreakers: SETS,
    bestOf: [1, 3], defaultBestOf: 3, recommendedFormats: ['single', 'groups'], terms: T('Standings', 'Match') },
  { id: 'chess', name: 'Chess', family: 'mind', entry: { kind: 'outcome' }, allowsDraw: true,
    decider: { kind: 'shootout', label: 'Armageddon' }, points: { win: 2, draw: 1, loss: 0 }, tieBreakers: ['points', 'headToHeadPoints', 'scoreFor'],
    bestOf: [1], defaultBestOf: 1, recommendedFormats: ['swiss', 'roundRobin'], terms: T('Standings', 'Game'),
    gaps: ['Tables show 2/1/0, which ranks exactly like 1/½/0.', 'Buchholz and Sonneborn-Berger tie-breaks are planned.'] },
  { id: 'basketball', name: 'Basketball', family: 'team', entry: { kind: 'score', unit: 'Points' }, allowsDraw: false,
    decider: { kind: 'none' }, points: { win: 2, draw: 0, loss: 1 }, tieBreakers: H2H_FIRST,
    bestOf: [1, 3, 5, 7], defaultBestOf: 1, recommendedFormats: ['groups', 'single', 'roundRobin'], terms: T('Standings', 'Game') },
  { id: 'hockey', name: 'Hockey', family: 'team', entry: { kind: 'score', unit: 'Goals' }, allowsDraw: true,
    decider: { kind: 'shootout', label: 'Shoot-out' }, points: { win: 3, draw: 1, loss: 0 }, tieBreakers: GOALS,
    bestOf: [1], defaultBestOf: 1, recommendedFormats: ['groups', 'roundRobin', 'single'], terms: T('Table', 'Match') },
  { id: 'volleyball', name: 'Volleyball', family: 'team', entry: { kind: 'series', unit: 'Sets' }, allowsDraw: false,
    decider: { kind: 'none' }, points: { win: 3, draw: 0, loss: 0 }, tieBreakers: ['points', 'scoreDifference', 'headToHeadPoints'],
    bestOf: [3, 5], defaultBestOf: 5, recommendedFormats: ['groups', 'roundRobin'], terms: T('Standings', 'Match') },
  { id: 'kabaddi', name: 'Kabaddi', family: 'team', entry: { kind: 'score', unit: 'Points' }, allowsDraw: true,
    decider: { kind: 'shootout', label: 'Golden raid' }, points: { win: 5, draw: 3, loss: 0 }, tieBreakers: GOALS,
    bestOf: [1], defaultBestOf: 1, recommendedFormats: ['roundRobin', 'groups'], terms: T('Points table', 'Match') },
  { id: 'table-tennis', name: 'Table tennis', family: 'racket', entry: { kind: 'series', unit: 'Games' }, allowsDraw: false,
    decider: { kind: 'none' }, points: { win: 2, draw: 0, loss: 1 }, tieBreakers: SETS,
    bestOf: [3, 5, 7], defaultBestOf: 5, recommendedFormats: ['groups', 'single'], terms: T('Standings', 'Match') },
  { id: 'pickleball', name: 'Pickleball', family: 'racket', entry: { kind: 'series', unit: 'Games' }, allowsDraw: false,
    decider: { kind: 'none' }, points: { win: 1, draw: 0, loss: 0 }, tieBreakers: SETS,
    bestOf: [1, 3], defaultBestOf: 1, recommendedFormats: ['roundRobin', 'double'], terms: T('Standings', 'Match') },
  { id: 'padel', name: 'Padel', family: 'racket', entry: { kind: 'series', unit: 'Sets' }, allowsDraw: false,
    decider: { kind: 'none' }, points: { win: 1, draw: 0, loss: 0 }, tieBreakers: SETS,
    bestOf: [1, 3], defaultBestOf: 3, recommendedFormats: ['groups', 'single'], terms: T('Standings', 'Match') },
  { id: 'carrom', name: 'Carrom', family: 'mind', entry: { kind: 'series', unit: 'Boards' }, allowsDraw: false,
    decider: { kind: 'none' }, points: { win: 2, draw: 0, loss: 0 }, tieBreakers: H2H_FIRST,
    bestOf: [1, 3], defaultBestOf: 3, recommendedFormats: ['single', 'roundRobin'], terms: T('Standings', 'Match') },
  { id: 'karate', name: 'Karate', family: 'combat', entry: { kind: 'score', unit: 'Points' }, allowsDraw: false,
    decider: { kind: 'shootout', label: "Judges' decision" }, points: { win: 1, draw: 0, loss: 0 }, tieBreakers: H2H_FIRST,
    bestOf: [1], defaultBestOf: 1, recommendedFormats: ['single', 'roundRobin'], terms: T('Standings', 'Bout'), sides: [RED, BLUE],
    gaps: ['First-point advantage (senshu), penalties and kata scoring are not recorded yet.', NO_REPECHAGE] },
  { id: 'taekwondo', name: 'Taekwondo', family: 'combat', entry: { kind: 'series', unit: 'Rounds' }, allowsDraw: false,
    decider: { kind: 'none' }, points: { win: 1, draw: 0, loss: 0 }, tieBreakers: H2H_FIRST,
    bestOf: [1, 3], defaultBestOf: 3, recommendedFormats: ['single', 'roundRobin'], terms: T('Standings', 'Bout'), sides: [BLUE, RED],
    gaps: ['Points inside each round and penalties are not recorded yet.'] },
  { id: 'judo', name: 'Judo', family: 'combat', entry: { kind: 'outcome' }, allowsDraw: false,
    decider: { kind: 'none' }, points: { win: 1, draw: 0, loss: 0 }, tieBreakers: H2H_FIRST,
    bestOf: [1], defaultBestOf: 1, recommendedFormats: ['single', 'roundRobin'], terms: T('Standings', 'Contest'), sides: [WHITE, BLUE],
    gaps: ['How a contest was won (ippon, waza-ari, penalties) is not recorded yet.', NO_REPECHAGE] },
  { id: 'bjj', name: 'BJJ', family: 'combat', entry: { kind: 'score', unit: 'Points' }, allowsDraw: false,
    decider: { kind: 'shootout', label: 'Referee decision' }, points: { win: 1, draw: 0, loss: 0 }, tieBreakers: H2H_FIRST,
    bestOf: [1], defaultBestOf: 1, recommendedFormats: ['single', 'double'], terms: T('Standings', 'Match'),
    gaps: ['Advantages, penalties and submissions are not recorded yet. For a submission, enter a higher score for the winner.'] },
  { id: 'boxing', name: 'Boxing', family: 'combat', entry: { kind: 'outcome' }, allowsDraw: false,
    decider: { kind: 'none' }, points: { win: 1, draw: 0, loss: 0 }, tieBreakers: H2H_FIRST,
    bestOf: [1], defaultBestOf: 1, recommendedFormats: ['single'], terms: T('Standings', 'Bout'), sides: [RED, BLUE],
    gaps: ["How a bout was won (judges' scores, stoppage) is not recorded yet."] },
  { id: 'combat', name: 'Other combat', family: 'combat', entry: { kind: 'score', unit: 'Points' }, allowsDraw: false,
    decider: { kind: 'none' }, points: { win: 1, draw: 0, loss: 0 }, tieBreakers: H2H_FIRST,
    bestOf: [1], defaultBestOf: 1, recommendedFormats: ['single', 'double'], terms: T('Standings', 'Bout') },
  { id: 'esports', name: 'Esports', family: 'esports', entry: { kind: 'series', unit: 'Maps' }, allowsDraw: false,
    decider: { kind: 'none' }, points: { win: 3, draw: 0, loss: 0 }, tieBreakers: SETS,
    bestOf: [1, 3, 5, 7], defaultBestOf: 3, recommendedFormats: ['double', 'swiss', 'single'], terms: T('Standings', 'Match') },
  { id: 'other', name: 'Other', family: 'other', entry: { kind: 'score', unit: 'Score' }, allowsDraw: true,
    decider: { kind: 'shootout', label: 'Tie-breaker' }, points: { win: 3, draw: 1, loss: 0 }, tieBreakers: H2H_FIRST,
    bestOf: [1, 3, 5, 7], defaultBestOf: 1, recommendedFormats: ['single', 'roundRobin'], terms: T('Table', 'Match') },
];

export class InvalidSportResultError extends Error {}

export function sportById(id: string | undefined): SportProfile {
  return SPORTS.find((s) => s.id === id) ?? SPORTS.find((s) => s.id === 'other')!;
}

/**
 * The length a league or group match is checked at. Most sports can play a single game, and their
 * league scores are checked as one. Volleyball and table tennis never do, so theirs are checked at
 * the tournament's match length, or the sport's usual one.
 */
export function leagueBestOf(sport: SportProfile, bestOf: number): number {
  if (sport.bestOf.includes(1)) return 1;
  return sport.bestOf.includes(bestOf) ? bestOf : sport.defaultBestOf;
}

/**
 * Validates a result against a sport's rules.
 * `knockout` true means someone must advance, so a level score needs a decider.
 */
export function validateSportResult(sport: SportProfile, r: MatchResult, opts: { knockout: boolean; bestOf: number }): void {
  if (![r.home, r.away].every((v) => Number.isInteger(v) && v >= 0)) throw new InvalidSportResultError('Scores must be whole numbers, zero or more.');
  if (!sport.bestOf.includes(opts.bestOf)) throw new InvalidSportResultError(`${sport.name} does not play best of ${opts.bestOf}.`);
  if (sport.entry.kind === 'series' && opts.bestOf > 1) {
    try { assertBestOf(r, opts.bestOf); } catch (e) { throw new InvalidSportResultError((e as Error).message); }
    return;
  }
  if (sport.entry.kind === 'outcome') {
    const ok = (r.home === 1 && r.away === 0) || (r.home === 0 && r.away === 1) || (r.home === 1 && r.away === 1);
    if (!ok || (r.home === r.away && !sport.allowsDraw)) {
      throw new InvalidSportResultError(`A ${sport.name.toLowerCase()} ${sport.terms.match.toLowerCase()} is a ${sport.allowsDraw ? 'win, a draw or a loss' : 'win or a loss'}.`);
    }
  }
  const match = sport.terms.match.toLowerCase();
  const level = r.home === r.away;
  if (!level) return;
  if (opts.knockout) {
    if (sport.decider.kind === 'none') throw new InvalidSportResultError(`A ${sport.name.toLowerCase()} ${match} cannot end level; enter the winner's score.`);
    const p = r.penalties;
    if (!p || p.home === p.away) throw new InvalidSportResultError(`A level knockout ${match} needs a ${sport.decider.label.toLowerCase()} result with a winner.`);
  } else if (!sport.allowsDraw) {
    throw new InvalidSportResultError(`A ${sport.name.toLowerCase()} ${match} cannot end level.`);
  }
}
