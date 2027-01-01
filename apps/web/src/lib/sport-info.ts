import { SPORTS, type SportProfile } from "@hostmymatch/competition-engine";

const FAMILY_ORDER = ["racket", "combat", "team", "bat", "mind", "esports", "other"];
const rank = (s: SportProfile) => (s.id === "badminton" ? -1 : FAMILY_ORDER.indexOf(s.family));

/** Every sport, in the order the product leads with: badminton, other racket sports, martial arts, the rest. */
export const SPORTS_BY_FOCUS: SportProfile[] = [...SPORTS].sort((a, b) => rank(a) - rank(b));

const TIE_BREAK_NAMES: Record<string, string> = {
  scoreDifference: "difference", scoreFor: "scored", headToHeadPoints: "head-to-head", headToHeadScoreDifference: "head-to-head difference",
};

/** What a sport's profile will do, in plain words. */
export function rulesFor(s: SportProfile): string[] {
  const match = s.terms.match.toLowerCase();
  return [
    s.entry.kind === "outcome" ? `Enter each ${match} as a ${s.allowsDraw ? "win, draw or loss" : "win or a loss"}.` : `Scores are entered as ${s.entry.unit.toLowerCase()}.`,
    `${s.terms.table}: win ${s.points.win}${s.allowsDraw ? `, draw ${s.points.draw}` : ""}, loss ${s.points.loss}.`,
    `Ties on points split by ${s.tieBreakers.slice(1).map((t) => TIE_BREAK_NAMES[t] ?? t).join(", then ")}.`,
    s.decider.kind === "shootout" ? `A level knockout ${match} goes to a ${s.decider.label.toLowerCase()}.` : `A ${match} cannot end level.`,
    ...(s.sides ? [`The first name drawn is ${s.sides[0].name.toLowerCase()}, the second is ${s.sides[1].name.toLowerCase()}.`] : []),
  ];
}
