import data from "../../../../data/real-competitions/fifa-world-cup-2022-knockout.json";
import { resolveKnockout, type MatchResult, type Participant } from "@hostmymatch/competition-engine";

type MatchMeta = MatchResult & { date: string; venue: string };

export const worldCup = {
  slug: "world-cup-2022",
  ...data.competition,
  source: data.source,
  verifiedOn: data.verifiedOn,
  final: data.final,
  thirdPlace: data.thirdPlace,
};

const byId = new Map<string, Participant>(data.participants.map((p) => [p.id, p]));
export const teamById = (id: string) => byId.get(id);

const draw = data.draw.map((id) => byId.get(id) ?? null);
const matches = data.matches as Record<string, MatchMeta>;

/** The bracket, derived by the engine from the real draw and real results. */
export const worldCupState = resolveKnockout(draw, matches);

export const matchMeta = (id: string): MatchMeta | undefined => matches[id];
export const matchIds = Object.keys(matches);

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
export const formatDate = (iso: string) => dateFmt.format(new Date(`${iso}T00:00:00Z`));
