import Link from "next/link";
import { TeamBadge } from "@/components/team-badge";
import { worldCup, worldCupState, formatDate, matchMeta } from "@/lib/world-cup-2022";

export default function Home() {
  const champion = worldCupState.champion;
  const final = matchMeta("R4M1");
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <section className="max-w-3xl">
        <p className="text-sm font-medium text-brand">Tournaments, leagues and fests</p>
        <h1 className="display mt-3 text-4xl font-extrabold uppercase leading-[0.95] sm:text-6xl">
          Run the bracket.
          <br />
          Not the spreadsheet.
        </h1>
        <p className="mt-5 max-w-[60ch] text-lg text-ink-2">
          Draws, results that both sides confirm, and a live public page, for a college fest, a club league or a
          weekend esports cup.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/new" className="inline-flex h-11 items-center rounded-md bg-ink px-5 text-sm font-semibold text-paper hover:opacity-90">
            Run your own knockout
          </Link>
          <Link href={`/c/${worldCup.slug}`} className="inline-flex h-11 items-center rounded-md border border-line-strong bg-surface px-5 text-sm font-semibold hover:border-ink">
            See a real bracket
          </Link>
        </div>
      </section>

      <section aria-labelledby="competitions" className="mt-14">
        <div className="flex items-baseline justify-between border-b border-line pb-3">
          <h2 id="competitions" className="display text-2xl font-extrabold uppercase">Competitions</h2>
          <span className="text-sm text-ink-3">1 archived</span>
        </div>

        <Link
          href={`/c/${worldCup.slug}`}
          className="group mt-4 grid gap-6 rounded-xl border border-line bg-surface p-5 transition-colors hover:border-ink sm:grid-cols-[1fr_auto] sm:p-6"
        >
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-3">
              {worldCup.sport} · {worldCup.stage} · {worldCup.host}
            </p>
            <h3 className="display mt-2 text-3xl font-extrabold uppercase leading-none group-hover:underline">
              {worldCup.name}
            </h3>
            <p className="mt-3 text-sm text-ink-2">
              16 teams · single elimination · 15 matches{final ? ` · final on ${formatDate(final.date)}` : ""}
            </p>
          </div>
          {champion && (
            <div className="flex items-center gap-3 sm:justify-end">
              <TeamBadge team={champion} size="md" />
              <div>
                <p className="text-xs text-ink-3">Champion</p>
                <p className="font-semibold">{champion.name}</p>
              </div>
            </div>
          )}
        </Link>
        <p className="mt-3 text-xs text-ink-3">
          Real results, verified {worldCup.verifiedOn} against{" "}
          <a href={worldCup.source} className="underline underline-offset-2 hover:text-ink">Wikipedia</a>.
        </p>
      </section>
    </div>
  );
}
