import type { Metadata } from "next";
import Link from "next/link";
import { Bracket } from "@/components/bracket";
import { Scoreboard } from "@/components/scoreboard";
import { TeamRibbon } from "@/components/team-ribbon";
import { formatDate, matchMeta, teamById, worldCup, worldCupState } from "@/lib/world-cup-2022";

export const metadata: Metadata = { title: "FIFA World Cup 2022 knockout stage" };

export default function WorldCupPage() {
  const final = worldCupState.rounds.at(-1)?.[0];
  const finalMeta = matchMeta("R4M1");
  const third = worldCup.thirdPlace;
  const thirdHome = teamById(third.home);
  const thirdAway = teamById(third.away);
  const field = worldCupState.rounds[0]?.flatMap((m) => [m.home, m.away]).filter((t) => t !== null) ?? [];

  return (
    <div>
      <section className="relative overflow-hidden bg-cobalt text-white">
        <div className="relative z-10 mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 sm:pb-24 sm:pt-14">
          <nav aria-label="Breadcrumb" className="text-sm text-white/75">
            <Link href="/" className="hover:text-white">Home</Link> <span aria-hidden>/</span> World Cup 2022
          </nav>
          <h1 className="anim-rise display mt-4 text-[clamp(3rem,9vw,7.5rem)] font-black">{worldCup.name}</h1>
          <p className="anim-rise mt-3 text-lg text-white/85" style={{ animationDelay: "120ms" }}>
            Knockout stage in Qatar, 16 teams, 3 to 18 December 2022.{" "}
            <span className="chip ml-1 inline-block bg-signal px-3 py-0.5 text-sm font-bold text-[#14162b]">Finished</span>
          </p>
        </div>
        <TeamRibbon teams={field} className="absolute inset-x-0 bottom-0 h-8 sm:h-12" />
      </section>

      {final && finalMeta && (
        <section aria-labelledby="final-heading" className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="final-heading" className="display text-3xl font-black">Final</h2>
            <p className="text-ink-3">{formatDate(finalMeta.date)}, {finalMeta.venue}</p>
          </div>
          <Link href={`/c/${worldCup.slug}/m/R4M1`} className="mt-4 block hover:opacity-95" aria-label="Open the final: Argentina against France">
            <Scoreboard match={final} size="md" />
          </Link>
        </section>
      )}

      <section aria-labelledby="bracket-heading" className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="bracket-heading" className="display text-3xl font-black">Bracket</h2>
          <p className="text-sm text-ink-3">
            Shoot-out scores in brackets. Select a match for the details. How teams got here:{" "}
            <Link href={`/c/${worldCup.slug}/group-c`} className="font-semibold text-cobalt underline underline-offset-4 dark:text-brand">Group C table</Link>
          </p>
        </div>
        <Bracket state={worldCupState} hrefFor={(m) => `/c/${worldCup.slug}/m/${m.id}`} />

        {thirdHome && thirdAway && (
          <p className="mt-6 text-ink-2">
            Third place went to <span className="font-semibold text-ink">{thirdHome.name}</span>, {third.homeScore}–{third.awayScore}{" "}
            against {thirdAway.name} on {formatDate(third.date)}.
          </p>
        )}
        <p className="mt-2 text-sm text-ink-3">
          Results from <a href={worldCup.source} className="underline underline-offset-4 hover:text-ink">Wikipedia, 2022 FIFA World Cup knockout stage</a>,
          checked on {worldCup.verifiedOn}. The HostMyMatch engine builds the bracket from the draw and these results.
        </p>
      </section>
    </div>
  );
}
