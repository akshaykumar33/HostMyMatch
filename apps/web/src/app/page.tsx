import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { HomeHero } from "@/components/home-hero";
import { Reveal } from "@/components/reveal";
import { Photo } from "@/components/photo";
import { Scoreboard } from "@/components/scoreboard";
import { SportIcon, SportTile } from "@/lib/sport-icons";
import { SPORTS_BY_FOCUS } from "@/lib/sport-info";
import { formatDate, matchMeta, worldCup, worldCupState } from "@/lib/world-cup-2022";

const martialArts = SPORTS_BY_FOCUS.filter((s) => s.family === "combat" && s.id !== "combat");
const sports = SPORTS_BY_FOCUS.filter((s) => s.id !== "other" && s.id !== "combat");

const offers = [
  { title: "Tournaments", text: "Knockout, double elimination, league, groups and Swiss. Brackets and tables update the moment a score is in.", href: "/tournaments/new", live: true },
  { title: "Club dashboard", text: "Every tournament your club runs in one place, with who recorded each result. Look round with example clubs.", href: "/host", live: true },
  { title: "Casual matches", text: "Post a game, fill the spots, split the cost.", href: null, live: false },
  { title: "Venues", text: "Halls, courts and turfs list their slots. Book one and host there.", href: "/venues", live: false },
];

const quiet = "btn border border-white/40 bg-black/30 text-white hover:bg-black/60";

function OfferRow({ href, children }: { href: string | null; children: React.ReactNode }) {
  const look = "grid gap-1 py-6 sm:grid-cols-[13rem_1fr_auto] sm:items-baseline sm:gap-6";
  return href ? <Link href={href} className={`group ${look}`}>{children}</Link> : <div className={look}>{children}</div>;
}

export default function Home() {
  const final = worldCupState.rounds.at(-1)?.[0];
  const finalMeta = matchMeta("R4M1");

  return (
    <>
      <HomeHero />
      <Reveal />

      {/* ---------- the two sports we lead with, side by side ---------- */}
      <section aria-label="Badminton and martial arts" className="grid lg:grid-cols-2">
        <article data-mode="dark" className="relative isolate flex min-h-[26rem] items-end overflow-hidden bg-ground">
          <Photo photo="shuttles" fade="bottom" sizes="(min-width:1024px) 50vw, 100vw" className="-z-10" />
          <div className="p-6 sm:p-10">
            <h2 className="headline text-4xl sm:text-5xl">Badminton</h2>
            <p className="mt-3 max-w-[40ch] text-lg">Singles, doubles and club nights. Enter games won and the draw moves itself on.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/tournaments/new?sport=badminton" className="btn btn-accent">Create a badminton draw</Link>
              <Link href="/sports/badminton" className={quiet}>How it works</Link>
              <Link href="/c/paris-2024-badminton" className={quiet}>Paris 2024 results</Link>
            </div>
          </div>
        </article>
        <article data-mode="dark" className="relative isolate flex min-h-[26rem] items-end overflow-hidden bg-ground">
          <Photo photo="judo" fade="bottom" sizes="(min-width:1024px) 50vw, 100vw" className="-z-10" />
          <div className="p-6 sm:p-10">
            <h2 className="headline text-4xl sm:text-5xl">Martial arts</h2>
            <p className="mt-3 max-w-[40ch] text-lg">Five arts, five rule sets. Red and blue, white and blue: every athlete on the right side.</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {martialArts.map((s) => (
                <li key={s.id}><Link href={`/sports/${s.id}`} className={quiet}><SportIcon sport={s.id} size={20} /> {s.name}</Link></li>
              ))}
            </ul>
          </div>
        </article>
      </section>

      {/* ---------- every sport ---------- */}
      <section aria-labelledby="sports-title" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 id="sports-title" className="headline text-3xl sm:text-4xl">Pick your sport</h2>
        <ul className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {sports.map((s) => (
            <li key={s.id} data-reveal>
              <Link href={`/sports/${s.id}`} className="card card-hover press group flex h-full min-h-28 flex-col justify-between gap-4 p-4 text-ink">
                <SportTile sport={s.id} size={52} className="transition-transform duration-300 ease-[var(--ease-spring)] group-hover:-translate-y-1 motion-reduce:transform-none" />
                <span className="text-lg font-bold">{s.name}</span>
              </Link>
            </li>
          ))}
          <li>
            <Link href="/tournaments/new" className="group flex h-full min-h-28 flex-col justify-between gap-4 rounded-card border border-dashed border-line-strong p-4">
              <SportTile sport="other" size={52} />
              <span className="text-lg font-bold">Any other game</span>
            </Link>
          </li>
        </ul>
      </section>

      {/* ---------- what you can host ---------- */}
      <section aria-labelledby="host-title" className="border-y border-line bg-surface">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1.6fr]">
          <h2 id="host-title" className="headline text-3xl sm:text-4xl">What you can host</h2>
          <ul className="divide-y divide-line border-y border-line">
            {offers.map((o) => (
              <li key={o.title} data-reveal>
                <OfferRow href={o.href}>
                  <span className="text-2xl font-bold group-hover:text-accent-text">{o.title}</span>
                  <span className="text-ink-2">{o.text}</span>
                  <span className={`text-sm font-semibold ${o.live ? "text-win" : "text-ink-3"}`}>{o.live ? "Ready now" : "Coming later"}</span>
                </OfferRow>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- real results ---------- */}
      <section aria-labelledby="real-title" className="bg-ground text-ink">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <h2 id="real-title" className="headline text-3xl sm:text-4xl">Real results, replayed</h2>
          {final && finalMeta && (
            <>
              <Link href={`/c/${worldCup.slug}/m/R4M1`} aria-label="Argentina 3, France 3, Argentina won 4–2 on penalties. Open the final" className="mt-8 block overflow-hidden rounded-card">
                <Scoreboard match={final} size="md" />
              </Link>
              <p className="mt-2 text-sm text-ink-2">World Cup 2022 final, {formatDate(finalMeta.date)}, {finalMeta.venue}</p>
            </>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`/c/${worldCup.slug}`} className="btn btn-accent">Open the knockout bracket <ArrowRight weight="bold" size={18} aria-hidden /></Link>
            <Link href={`/c/${worldCup.slug}/group-c`} className="btn btn-quiet">See the Group C table</Link>
            <Link href="/explore" className="btn btn-quiet">Explore every result</Link>
          </div>
          <p className="mt-6 text-sm text-ink-3">
            Scores from <a href={worldCup.source} className="underline underline-offset-4 hover:text-ink">Wikipedia</a>, checked {worldCup.verifiedOn}. Photos from <a href="https://unsplash.com" className="underline underline-offset-4 hover:text-ink">Unsplash</a> and the public domain.
          </p>
        </div>
      </section>
    </>
  );
}
