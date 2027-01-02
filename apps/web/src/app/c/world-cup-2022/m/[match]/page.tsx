import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { roundName } from "@hostmymatch/competition-engine";
import { Scoreboard } from "@/components/scoreboard";
import { TeamBadge, readableOn } from "@/components/team-badge";
import { formatDate, matchIds, matchMeta, teamById, worldCup, worldCupState } from "@/lib/world-cup-2022";

export function generateStaticParams() {
  return matchIds.map((match) => ({ match }));
}

function findMatch(id: string) {
  return worldCupState.rounds.flat().find((m) => m.id === id);
}

export async function generateMetadata({ params }: PageProps<"/c/world-cup-2022/m/[match]">): Promise<Metadata> {
  const { match } = await params;
  const m = findMatch(match);
  return { title: m ? `${m.home?.name} v ${m.away?.name}` : "Match" };
}

export default async function MatchPage({ params }: PageProps<"/c/world-cup-2022/m/[match]">) {
  const { match: id } = await params;
  const match = findMatch(id);
  const meta = matchMeta(id);
  if (!match || !meta || !match.result) notFound();

  const total = worldCupState.rounds.length;
  const round = roundName(match.round, total);
  const isFinal = id === "R4M1";
  const goals = isFinal ? worldCup.final.goals : [];
  const decided = match.result.penalties
    ? `Level after extra time, decided ${match.result.penalties.home}–${match.result.penalties.away} on penalties.`
    : "Decided in normal time.";

  return (
    <div>
      <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
        <nav aria-label="Breadcrumb" className="text-sm text-ink-3">
          <Link href="/" className="hover:text-ink">Home</Link> <span aria-hidden>/</span>{" "}
          <Link href={`/c/${worldCup.slug}`} className="hover:text-ink">World Cup 2022</Link> <span aria-hidden>/</span> {round}
        </nav>
        <h1 className="display mt-4 text-5xl font-black sm:text-6xl">{round}</h1>
        <p className="mt-2 text-ink-2">{formatDate(meta.date)}, {meta.venue}</p>
      </div>

      <div className="mx-auto mt-6 max-w-6xl px-4 sm:px-6">
        <Scoreboard match={match} />
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <p className="text-lg">
          <span className="font-bold">{match.winner?.name}</span> advance{isFinal ? " and win the World Cup" : ""}.{" "}
          <span className="text-ink-2">{decided}</span>
        </p>

        {isFinal ? (
          <section aria-labelledby="goals" className="mt-10">
            <h2 id="goals" className="display text-3xl font-black">Goals</h2>
            <ol className="mt-4 border-l-4 border-accent-text">
              {goals.map((g, i) => {
                const team = teamById(g.team) ?? null;
                return (
                  <li key={i} className="relative flex items-center gap-4 py-3 pl-6 sm:gap-6">
                    <span
                      className="display tabular chip grid h-12 w-20 shrink-0 place-items-center text-3xl font-black"
                      style={{ background: team?.color, color: readableOn(team?.color ?? "#5f6480") }}
                    >
                      {g.minute}
                    </span>
                    <TeamBadge team={team} />
                    <span className="min-w-0 flex-1 text-lg font-semibold">{g.player}</span>
                    {g.note && <span className="text-sm text-ink-3">{g.note}</span>}
                  </li>
                );
              })}
            </ol>
            <p className="mt-6 text-ink-2">
              Player of the match: <span className="font-bold text-ink">{worldCup.final.playerOfTheMatch}</span>
            </p>
          </section>
        ) : (
          <p className="mt-6 text-sm text-ink-3">
            Goal-by-goal detail is loaded for the final only. Scores come from the cited source.
          </p>
        )}

        <p className="mt-10 text-sm text-ink-3">
          Source: <a href={worldCup.source} className="underline underline-offset-4 hover:text-ink">Wikipedia</a>, checked on {worldCup.verifiedOn}.
        </p>
      </div>
    </div>
  );
}
