import data from "../../../../data/real-competitions/paris-2024-badminton.json";
import { resolveKnockout, type MatchResult, type Participant, type Side } from "@hostmymatch/competition-engine";

/** One match as published: games won, each game's score, and the date it was played. */
export type ParisMatch = MatchResult & { games: number[][]; date: string };
type Third = ParisMatch & { walkover?: Side };

export const paris = { slug: "paris-2024-badminton", ...data.competition, verifiedOn: data.verifiedOn };

export const parisEvents = data.events.map((e) => {
  const byId = new Map<string, Participant>(e.participants.map((p) => [p.id, p]));
  const matches = e.matches as unknown as Record<string, ParisMatch>;
  const state = resolveKnockout(e.draw.map((id) => (id ? (byId.get(id) ?? null) : null)), matches);
  const final = state.rounds.at(-1)![0]!;
  const third = e.thirdPlace as unknown as Third;
  const thirdHome = byId.get(e.thirdPlace.homeId)!;
  const thirdAway = byId.get(e.thirdPlace.awayId)!;
  const homeTookBronze = third.walkover ? third.walkover === "home" : third.home > third.away;
  return {
    slug: e.slug, name: e.name, source: e.source, players: e.competitors, nations: e.nations, startsOn: e.startsOn, endsOn: e.endsOn,
    participants: e.participants as Participant[], matches, state,
    gold: final.winner!, silver: final.winner!.id === final.home!.id ? final.away! : final.home!,
    bronze: homeTookBronze ? thirdHome : thirdAway,
    third: { ...third, homeTeam: thirdHome, awayTeam: thirdAway },
  };
});

export type ParisEvent = (typeof parisEvents)[number];
export const parisEvent = (slug: string) => parisEvents.find((e) => e.slug === slug);
