import data from "../../../../data/real-competitions/fifa-world-cup-2022-group-c.json";
import { standings, type Participant, type RoundRobinResult, type TieBreaker } from "@hostmymatch/competition-engine";

export const groupC = {
  name: `${data.competition.name} ${data.competition.stage}`,
  source: data.source,
  verifiedOn: data.verifiedOn,
  participants: data.participants as Participant[],
  results: data.results,
};

const byId = new Map(groupC.participants.map((p) => [p.id, p]));
export const groupTeam = (id: string) => byId.get(id);

/** The table, derived by the engine from the real results with FIFA's tie-breaker order. */
export const groupCTable = standings(groupC.participants, data.results as RoundRobinResult[], {
  tieBreakers: data.tieBreakers as TieBreaker[],
});

/** Top two in each group advanced to the round of 16. */
export const QUALIFY = 2;
