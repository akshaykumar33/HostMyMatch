import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { roundName } from "@hostmymatch/competition-engine";
import { TeamBadge } from "@/components/team-badge";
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
  const isFinal = id === "R4M1";
  const goals = isFinal ? worldCup.final.goals : [];
  const homeWon = match.winner?.id === match.home?.id;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-3">
        <Link href="/" className="hover:text-ink">Competitions</Link> <span aria-hidden>/</span>{" "}
        <Link href={`/c/${worldCup.slug}`} className="hover:text-ink">{worldCup.name}</Link> <span aria-hidden>/</span>{" "}
        {roundName(match.round, total)}
      </nav>

      <article className="mt-5 overflow-hidden rounded-xl border border-line bg-surface">
        <header className="border-b border-line px-5 py-3 text-xs font-semibold uppercase tracking-[0.08em] text-ink-3 sm:px-8">
          {roundName(match.round, total)} · {formatDate(meta.date)} · {meta.venue}
        </header>
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-5 py-8 sm:gap-6 sm:px-8 sm:py-10">
          <div className="flex flex-col items-center gap-3 text-center">
            <TeamBadge team={match.home} size="lg" />
            <span className={`display text-xl font-extrabold uppercase sm:text-3xl ${homeWon ? "" : "text-ink-3"}`}>{match.home?.name}</span>
          </div>
          <div className="text-center">
            <p className="display tabular text-6xl font-extrabold sm:text-7xl">
              {match.result.home}<span className="px-2 text-ink-3">–</span>{match.result.away}
            </p>
            <p className="mt-2 text-xs font-medium text-ink-2">
              {match.result.penalties
                ? `After extra time · ${match.result.penalties.home}–${match.result.penalties.away} on penalties`
                : "Full time"}
            </p>
          </div>
          <div className="flex flex-col items-center gap-3 text-center">
            <TeamBadge team={match.away} size="lg" />
            <span className={`display text-xl font-extrabold uppercase sm:text-3xl ${homeWon ? "text-ink-3" : ""}`}>{match.away?.name}</span>
          </div>
        </div>
        <p className="border-t border-line bg-surface-2 px-5 py-3 text-sm sm:px-8">
          <span className="font-semibold">{match.winner?.name}</span> advance{isFinal ? " and win the World Cup" : ""}.
        </p>
      </article>

      {isFinal ? (
        <section aria-labelledby="goals" className="mt-8">
          <h2 id="goals" className="display text-2xl font-extrabold uppercase">Goals</h2>
          <ol className="mt-3 divide-y divide-line rounded-xl border border-line bg-surface">
            {goals.map((g, i) => {
              const team = teamById(g.team);
              return (
                <li key={i} className="flex items-center gap-4 px-5 py-3">
                  <span className="tabular w-12 text-sm font-semibold">{g.minute}</span>
                  <TeamBadge team={team ?? null} />
                  <span className="flex-1">{g.player}</span>
                  {g.note && <span className="text-xs text-ink-3">{g.note}</span>}
                </li>
              );
            })}
          </ol>
          <p className="mt-3 text-sm text-ink-2">Player of the match: <span className="font-semibold text-ink">{worldCup.final.playerOfTheMatch}</span></p>
        </section>
      ) : (
        <p className="mt-6 text-sm text-ink-3">
          Goal-by-goal data is only loaded for the final in this prototype. Scores are from the cited source.
        </p>
      )}

      <p className="mt-8 text-xs text-ink-3">
        Source: <a href={worldCup.source} className="underline underline-offset-2 hover:text-ink">Wikipedia</a>, verified {worldCup.verifiedOn}.
      </p>
    </div>
  );
}
