import type { Metadata } from "next";
import Link from "next/link";
import { Bracket } from "@/components/bracket";
import { TeamBadge } from "@/components/team-badge";
import { formatDate, matchMeta, teamById, worldCup, worldCupState } from "@/lib/world-cup-2022";

export const metadata: Metadata = { title: "FIFA World Cup 2022 · Knockout stage" };

export default function WorldCupPage() {
  const final = worldCupState.rounds.at(-1)?.[0];
  const finalMeta = matchMeta("R4M1");
  const third = worldCup.thirdPlace;
  const thirdHome = teamById(third.home);
  const thirdAway = teamById(third.away);

  return (
    <div>
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          <nav aria-label="Breadcrumb" className="text-sm text-ink-3">
            <Link href="/" className="hover:text-ink">Competitions</Link> <span aria-hidden>/</span> {worldCup.name}
          </nav>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-3">
                {worldCup.sport} · {worldCup.host} · {worldCup.stage}
              </p>
              <h1 className="display mt-2 text-4xl font-extrabold uppercase leading-[0.95] sm:text-6xl">{worldCup.name}</h1>
              <p className="mt-3 text-ink-2">16 teams · single elimination · 3 Dec – 18 Dec 2022</p>
            </div>
            <span className="inline-flex h-8 items-center gap-2 rounded-full border border-line-strong px-3 text-xs font-semibold uppercase tracking-[0.06em] text-ink-2">
              <span aria-hidden className="size-2 rounded-full bg-win" /> Completed
            </span>
          </div>
        </div>
      </section>

      {final && finalMeta && final.result && (
        <section aria-labelledby="final-heading" className="border-b border-line bg-surface-2">
          <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
            <h2 id="final-heading" className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-3">
              Final · {formatDate(finalMeta.date)} · {finalMeta.venue}
            </h2>
            <Link href={`/c/${worldCup.slug}/m/R4M1`} className="mt-3 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 rounded-xl border border-line bg-surface px-3 py-5 hover:border-ink sm:gap-4 sm:px-8">
              <div className="flex items-center justify-end gap-3 text-right">
                <span className="display min-w-0 truncate text-lg font-extrabold uppercase sm:text-3xl">{final.home?.name}</span>
                <span className="hidden sm:inline-flex"><TeamBadge team={final.home} size="md" /></span>
              </div>
              <div className="text-center">
                <p className="display tabular whitespace-nowrap text-4xl font-extrabold sm:text-6xl">
                  {final.result.home}<span className="px-2 text-ink-3">–</span>{final.result.away}
                </p>
                {final.result.penalties && (
                  <p className="tabular mt-1 text-xs font-medium text-ink-2">
                    {final.result.penalties.home}–{final.result.penalties.away} on penalties
                  </p>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline-flex"><TeamBadge team={final.away} size="md" /></span>
                <span className="display min-w-0 truncate text-lg font-extrabold uppercase sm:text-3xl">{final.away?.name}</span>
              </div>
            </Link>
          </div>
        </section>
      )}

      <section aria-labelledby="bracket-heading" className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="bracket-heading" className="display text-2xl font-extrabold uppercase">Bracket</h2>
          <p className="text-sm text-ink-3">Penalty shoot-out scores in brackets. Select a match for details.</p>
        </div>
        <Bracket state={worldCupState} hrefFor={(m) => `/c/${worldCup.slug}/m/${m.id}`} />

        {thirdHome && thirdAway && (
          <p className="mt-6 text-sm text-ink-2">
            Third place: <span className="font-semibold text-ink">{thirdHome.name}</span> {third.homeScore}–{third.awayScore}{" "}
            {thirdAway.name}, {formatDate(third.date)}.
          </p>
        )}
        <p className="mt-2 text-xs text-ink-3">
          Source: <a href={worldCup.source} className="underline underline-offset-2 hover:text-ink">Wikipedia, 2022 FIFA World Cup knockout stage</a>,
          verified {worldCup.verifiedOn}. The bracket is computed by the HostMyMatch engine from the draw and these results.
        </p>
      </section>
    </div>
  );
}
