import type { Listing } from "./explore";
import { paris, parisEvents } from "./paris-2024";
import { formatDate, matchMeta, worldCup, worldCupState } from "./world-cup-2022";
import { groupC, groupCTable } from "./world-cup-2022-group-c";

const teams = worldCupState.rounds[0]!.flatMap((m) => [m.home!, m.away!]);
const cupEnd = matchMeta("R4M1")!.date;
const groupEnd = groupC.results.map((r) => r.date).sort().at(-1)!;

/** Every real competition we hold, built from the same sourced files as its pages. */
export const REAL_LISTINGS: Listing[] = [
  ...parisEvents.map((e): Listing => ({
    href: `/c/${paris.slug}/${e.slug}`, name: `Paris 2024, ${e.name.toLowerCase()}`, sport: "badminton", format: "groups", status: "finished",
    date: e.endsOn, when: formatDate(e.endsOn), place: `${paris.city}, ${paris.country}`, entrants: e.players, entrantWord: "players",
    winner: e.gold.name, people: [...e.participants.map((p) => p.name), "Olympics"], kind: "real",
  })),
  {
    href: `/c/${worldCup.slug}`, name: "FIFA World Cup 2022, knockout stage", sport: "football", format: "single", status: "finished",
    date: cupEnd, when: formatDate(cupEnd), place: worldCup.host, entrants: teams.length, entrantWord: "teams",
    winner: worldCupState.champion!.name, people: teams.map((t) => t.name), kind: "real",
  },
  {
    href: `/c/${worldCup.slug}/group-c`, name: groupC.name.replace(" Group", ", Group"), sport: "football", format: "roundRobin", status: "finished",
    date: groupEnd, when: formatDate(groupEnd), place: worldCup.host, entrants: groupC.participants.length, entrantWord: "teams",
    winner: groupCTable[0]!.participant.name, people: groupC.participants.map((t) => t.name), kind: "real",
  },
];
