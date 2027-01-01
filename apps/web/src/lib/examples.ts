import { TOURNAMENTS, play } from "@hostmymatch/demo-data";
import { DEFAULT_SETTINGS, toParticipants, type Tournament } from "./tournaments";

const PREFIX = "example-";

/** Example tournaments are invented, and say so wherever they are shown. */
export const isExample = (t: Pick<Tournament, "id">) => t.id.startsWith(PREFIX);

/** Every example tournament, newest first, with its results played out by the engine. */
export function exampleTournaments(now: number): Tournament[] {
  return [...TOURNAMENTS].sort((a, b) => a.daysAgo - b.daysAgo).map((spec) => {
    const participants = toParticipants(spec.entrants);
    return {
      id: PREFIX + spec.id, name: spec.name, game: spec.game, sport: spec.sport, format: spec.format,
      settings: {
        ...DEFAULT_SETTINGS, bestOf: spec.bestOf ?? 1, groupCount: spec.groupCount ?? DEFAULT_SETTINGS.groupCount,
        swissRounds: spec.swissRounds ?? DEFAULT_SETTINGS.swissRounds,
      },
      participants, ...play(spec, participants), createdAt: new Date(now - spec.daysAgo * 86_400_000).toISOString(),
    };
  });
}
