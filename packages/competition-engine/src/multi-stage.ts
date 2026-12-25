// Multi-stage helpers: groups feeding a knockout, and best-of series.

import type { MatchResult, Participant } from './knockout.ts';
import { InvalidResultError } from './knockout.ts';
import type { StandingRow } from './round-robin.ts';

/**
 * Splits participants into groups by "snake" seeding, so each group gets a fair mix of seeds:
 * with 4 groups, seeds 1-4 go to A-D, seeds 5-8 go D-A, and so on.
 */
export function snakeGroups(participants: readonly Participant[], groupCount: number): Participant[][] {
  if (groupCount < 1 || groupCount > participants.length) throw new RangeError('invalid group count');
  const groups: Participant[][] = Array.from({ length: groupCount }, () => []);
  participants.forEach((p, i) => {
    const row = Math.floor(i / groupCount);
    const col = i % groupCount;
    groups[row % 2 === 0 ? col : groupCount - 1 - col]!.push(p);
  });
  return groups;
}

/**
 * Builds the knockout draw from finished group tables: the top `qualify` of each group, with
 * winners kept apart from their own group's runners-up (A1 v B2, B1 v A2, C1 v D2, ...), the
 * standard World Cup crossover. Works for an even number of groups and 1 or 2 qualifiers.
 */
export function groupsToKnockoutDraw(tables: readonly (readonly StandingRow[])[], qualify: 1 | 2): (Participant | null)[] {
  if (tables.length === 0) throw new RangeError('no groups');
  const at = (g: number, pos: number) => {
    const row = tables[g]?.[pos - 1];
    if (!row) throw new RangeError(`group ${g + 1} has no position ${pos}`);
    return row.participant;
  };
  if (qualify === 1) return tables.map((_, g) => at(g, 1));
  if (tables.length % 2 !== 0) throw new RangeError('two qualifiers per group needs an even number of groups');
  const draw: Participant[] = [];
  for (let g = 0; g < tables.length; g += 2) draw.push(at(g, 1), at(g + 1, 2));
  for (let g = 0; g < tables.length; g += 2) draw.push(at(g + 1, 1), at(g, 2));
  return draw;
}

/**
 * Validates a best-of-n series score (games won by each side). A Bo3 must end 2-0 or 2-1; a
 * series stops as soon as one side reaches a majority, so 3-1 in a Bo3 is impossible.
 */
export function assertBestOf(result: MatchResult, bestOf: number): void {
  if (!Number.isInteger(bestOf) || bestOf < 1 || bestOf % 2 === 0) throw new RangeError('best-of must be a positive odd number');
  const need = Math.ceil(bestOf / 2);
  const hi = Math.max(result.home, result.away);
  const lo = Math.min(result.home, result.away);
  if (result.penalties) throw new InvalidResultError('a series has no shoot-out');
  if (hi !== need || lo < 0 || lo >= need || !Number.isInteger(lo))
    throw new InvalidResultError(`a best-of-${bestOf} ends when one side wins ${need} games`);
}
