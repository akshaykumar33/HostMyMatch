import Link from "next/link";
import { Scoreboard } from "@/components/scoreboard";
import { TeamRibbon } from "@/components/team-ribbon";
import { formatDate, matchMeta, worldCup, worldCupState } from "@/lib/world-cup-2022";

const lines = ["Run the draw.", "Call the scores.", "Crown a champion."];

export default function Home() {
  const final = worldCupState.rounds.at(-1)?.[0];
  const finalMeta = matchMeta("R4M1");
  const field = worldCupState.rounds[0]?.flatMap((m) => [m.home, m.away]).filter((t) => t !== null) ?? [];

  return (
    <>
      <section className="relative overflow-hidden bg-cobalt text-white">
        <div className="relative z-10 mx-auto max-w-6xl px-4 pb-24 pt-14 sm:px-6 sm:pb-32 sm:pt-20">
          <h1 className="display text-[clamp(3.5rem,11vw,9rem)] font-black">
            {lines.map((line, i) => (
              <span key={line} className="anim-rise block" style={{ animationDelay: `${i * 140}ms` }}>
                {line}
              </span>
            ))}
          </h1>
          <p className="anim-rise mt-6 max-w-[46ch] text-lg text-white/85" style={{ animationDelay: "480ms" }}>
            Brackets, results both sides confirm, and a public page your players actually check. For a college fest,
            a club league or a Friday night cup.
          </p>
          <div className="anim-rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: "560ms" }}>
            <Link href="/tournaments/new" className="chip inline-flex h-12 items-center bg-signal px-7 text-base font-bold text-[#14162b] hover:brightness-95">
              Create a tournament
            </Link>
            <Link href={`/c/${worldCup.slug}`} className="inline-flex h-12 items-center border-2 border-white/70 px-6 text-base font-semibold text-white hover:bg-white hover:text-cobalt">
              Replay the 2022 World Cup
            </Link>
          </div>
        </div>
        <TeamRibbon teams={field} className="absolute inset-x-0 bottom-0 h-10 sm:h-14" />
      </section>

      {final && finalMeta && (
        <section aria-labelledby="final-title" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="final-title" className="display text-4xl font-black sm:text-5xl">The best final ever played, replayed</h2>
            <p className="text-ink-3">
              {formatDate(finalMeta.date)}, {finalMeta.venue}
            </p>
          </div>
          <Link href={`/c/${worldCup.slug}/m/R4M1`} className="mt-6 block hover:opacity-95" aria-label="Argentina 3, France 3, 4–2 on penalties. Open the final">
            <Scoreboard match={final} />
          </Link>
          <p className="mt-4 max-w-[60ch] text-ink-2">
            Every score in the{" "}
            <Link href={`/c/${worldCup.slug}`} className="font-semibold text-cobalt underline underline-offset-4 dark:text-brand">
              World Cup 2022 bracket
            </Link>{" "}
            is real, checked against{" "}
            <a href={worldCup.source} className="underline underline-offset-4 hover:text-ink">Wikipedia</a>, and pushed
            through the same engine that runs your bracket.
          </p>
        </section>
      )}
    </>
  );
}
