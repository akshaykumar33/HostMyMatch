import Link from "next/link";
import { ArrowRight, ChartBar, Clock, Trophy } from "@phosphor-icons/react/dist/ssr";
import type { KnockoutMatch } from "@hostmymatch/competition-engine";
import { parisEvents } from "@/lib/paris-2024";
import type { PhotoKey } from "@/lib/photos";
import { formatDate, matchMeta, worldCup, worldCupState } from "@/lib/world-cup-2022";
import { Photo } from "./photo";
import { TeamBadge } from "./team-badge";

const Later = () => <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-ink-2"><Clock size={18} weight="duotone" aria-hidden /> Coming later</p>;
const zoom = "transition-transform duration-500 ease-[var(--ease-out-firm)] group-hover:scale-105 motion-reduce:transform-none";

/** What works today is large and in colour; what comes later is smaller and says so. */
export function HostOffers() {
  return (
    <section aria-labelledby="host-title" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <h2 id="host-title" className="headline text-3xl sm:text-5xl">What you can host</h2>
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6">
        <Link data-reveal href="/tournaments/new" className="card card-hover press group grid grid-cols-1 overflow-hidden text-ink md:col-span-2 md:grid-cols-2 lg:col-span-4">
          <div className="flex flex-col items-start p-6 sm:p-8">
            <h3 className="headline text-3xl sm:text-4xl">Tournaments</h3>
            <p className="mb-8 mt-3 text-lg text-ink-2">Knockout, double elimination, league, groups and Swiss. Brackets and tables update the moment a score is in.</p>
            <span className="mt-auto inline-flex items-center gap-2 font-bold text-accent-text">Create one now <ArrowRight size={18} weight="bold" aria-hidden /></span>
          </div>
          <div className="relative min-h-60 overflow-hidden lg:min-h-80"><Photo photo="volleyball" fade="none" sizes="(min-width:1024px) 33vw, 100vw" className={zoom} /></div>
        </Link>
        <Link data-reveal href="/host" className="press group relative isolate flex min-h-64 flex-col items-start overflow-hidden rounded-card bg-accent p-6 text-accent-ink sm:p-8 md:col-span-2 lg:col-span-2">
          <ChartBar size={190} weight="duotone" aria-hidden className={`absolute -bottom-8 -right-8 -z-10 opacity-25 ${zoom}`} />
          <h3 className="headline text-3xl sm:text-4xl">Club dashboard</h3>
          <p className="mb-8 mt-3 text-lg">Every tournament your club runs, and who recorded each result.</p>
          <span className="mt-auto inline-flex items-center gap-2 font-bold">Look round example clubs <ArrowRight size={18} weight="bold" aria-hidden /></span>
        </Link>
        <Link data-reveal href="/venues" className="card card-hover press group grid grid-cols-[minmax(0,1fr)_38%] overflow-hidden text-ink lg:col-span-3">
          <div className="p-6"><h3 className="headline text-2xl">Venues</h3><p className="mt-2 text-ink-2">Halls, courts and turfs list their slots. Book one and host there.</p><Later /></div>
          <div className="relative overflow-hidden"><Photo photo="basketball" fade="none" sizes="(min-width:1024px) 20vw, 40vw" className={zoom} /></div>
        </Link>
        <div data-reveal className="card grid grid-cols-[minmax(0,1fr)_38%] overflow-hidden text-ink lg:col-span-3">
          <div className="p-6"><h3 className="headline text-2xl">Casual matches</h3><p className="mt-2 text-ink-2">Post a game, fill the spots, split the cost.</p><Later /></div>
          <div className="relative overflow-hidden"><Photo photo="shuttle" fade="none" sizes="(min-width:1024px) 20vw, 40vw" /></div>
        </div>
      </div>
    </section>
  );
}

function ResultCard({ href, photo, title, when, match, scores, note }: {
  href: string; photo: PhotoKey; title: string; when: string; match: KnockoutMatch; scores: [number[], number[]]; note: string;
}) {
  return (
    <Link data-reveal href={href} className="card card-hover press group flex flex-col overflow-hidden text-ink">
      <div className="relative h-52 overflow-hidden sm:h-64"><Photo photo={photo} fade="none" sizes="(min-width:1024px) 50vw, 100vw" className={zoom} /></div>
      <div className="flex flex-1 flex-col p-6 sm:p-8">
        <h3 className="headline text-2xl sm:text-3xl">{title}</h3>
        <p className="mt-1 text-sm text-ink-2">{when}</p>
        <ul className="mt-6 grid gap-4">
          {[match.home!, match.away!].map((team, i) => {
            const won = match.winner?.id === team.id;
            return (
              <li key={team.id} className={`flex items-center gap-3 ${won ? "" : "text-ink-2"}`}>
                <TeamBadge team={team} />
                <span className={`min-w-0 flex-1 text-lg leading-tight sm:text-xl ${won ? "font-bold" : ""}`}>{team.name}{won && <Trophy size={20} weight="fill" role="img" aria-label="Winner" className="ml-2 inline align-[-3px] text-accent-text" />}</span>
                <span className="score flex gap-4 text-3xl sm:text-5xl">{scores[i]!.map((n, g) => <span key={g} className="min-w-[1ch] text-right">{n}</span>)}</span>
              </li>
            );
          })}
        </ul>
        <p className="mt-auto pt-6 text-sm font-semibold text-ink-2">{note}</p>
      </div>
    </Link>
  );
}

/** Two finals with published scores, one from each competition on the site. */
export function RealResults() {
  const football = worldCupState.rounds.at(-1)![0]!;
  const meta = matchMeta("R4M1")!;
  const event = parisEvents.find((e) => e.slug === "mens-singles")!;
  const singles = event.state.rounds.at(-1)![0]!;
  const { games, date } = event.matches[singles.id]!;
  const pens = football.result!.penalties!;
  return (
    <section aria-labelledby="real-title" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <h2 id="real-title" className="headline text-3xl sm:text-5xl">Real results, replayed</h2>
      <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ResultCard href={`/c/${worldCup.slug}/m/R4M1`} photo="football" title="World Cup 2022 final" when={`${formatDate(meta.date)}, ${meta.venue}`}
          match={football} scores={[[football.result!.home], [football.result!.away]]} note={`${football.winner!.name} won ${Math.max(pens.home, pens.away)}–${Math.min(pens.home, pens.away)} on penalties`} />
        <ResultCard href={`/c/paris-2024-badminton/mens-singles/m/${singles.id}`} photo="badminton" title="Paris 2024 men's singles final" when={formatDate(date)}
          match={singles} scores={[games.map((g) => g[0]!), games.map((g) => g[1]!)]} note={`${singles.winner!.name} won in ${games.length} games`} />
      </div>
      <Link href="/explore" className="btn btn-accent mt-6">Explore every result <ArrowRight weight="bold" size={18} aria-hidden /></Link>
      <p className="mt-6 text-sm text-ink-3">
        Scores from <a href={worldCup.source} className="underline underline-offset-4 hover:text-ink">Wikipedia (World Cup)</a> and <a href={event.source} className="underline underline-offset-4 hover:text-ink">Wikipedia (men&apos;s singles)</a>. Photos show the sport, not these matches, and come from <a href="https://unsplash.com" className="underline underline-offset-4 hover:text-ink">Unsplash</a> and the public domain.
      </p>
    </section>
  );
}
