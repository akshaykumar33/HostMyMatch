import Link from "next/link";
import { HomeHero } from "@/components/home-hero";
import { HostOffers, RealResults } from "@/components/home-sections";
import { Reveal } from "@/components/reveal";
import { Photo } from "@/components/photo";
import { SportIcon, SportTile } from "@/lib/sport-icons";
import { SPORTS_BY_FOCUS } from "@/lib/sport-info";

const martialArts = SPORTS_BY_FOCUS.filter((s) => s.family === "combat" && s.id !== "combat");
const sports = SPORTS_BY_FOCUS.filter((s) => s.id !== "other" && s.id !== "combat");

const quiet = "btn border border-white/40 bg-black/30 text-white hover:bg-black/60";

export default function Home() {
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

      <HostOffers />
      <RealResults />
    </>
  );
}
