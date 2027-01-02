import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { sportById } from "@hostmymatch/competition-engine";
import { SportTile } from "@/lib/sport-icons";
import { FieldArt } from "./field-art";

const GROUPS = [
  { title: "Explore", links: [["/explore", "Find a tournament"], ["/c/paris-2024-badminton", "Paris 2024 badminton"], ["/c/world-cup-2022", "World Cup 2022"]] },
  { title: "Host", links: [["/host", "Club dashboard"], ["/tournaments", "Your tournaments"], ["/venues", "Venues"]] },
] as const;

const SPORTS = ["badminton", "karate", "judo", "taekwondo", "boxing", "tennis", "table-tennis", "football", "cricket", "chess"];

/** The closing scene of every page: what to do next, every sport one tap away, and the name written large. */
export function SiteFooter() {
  return (
    <footer className="relative isolate mt-16 overflow-hidden rounded-t-[2.5rem] bg-field pb-24 text-field-ink md:pb-0">
      <div aria-hidden className="surface-art absolute inset-0 -z-10">
        <FieldArt theme="court" className="absolute -top-4 right-[-20%] w-[150%] lg:right-[-4%] lg:w-[62rem]" />
      </div>
      <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:pt-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div>
            <p className="headline max-w-[13ch] text-4xl sm:text-5xl lg:text-6xl">Every match has a story.</p>
            <Link href="/tournaments/new" className="btn btn-lg btn-field mt-8">Create tournament <ArrowRight size={20} weight="bold" aria-hidden /></Link>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-6 self-end">
            {GROUPS.map((g) => (
              <div key={g.title}>
                <h2 className="display text-base">{g.title}</h2>
                <ul className="mt-3">
                  {g.links.map(([href, label]) => (
                    <li key={href}><Link href={href} className="inline-flex min-h-11 items-center font-medium decoration-2 underline-offset-4 hover:underline">{label}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <ul className="mt-12 grid grid-cols-5 gap-x-2 gap-y-5 lg:grid-cols-10">
          {SPORTS.map((id) => (
            <li key={id}>
              <Link href={`/sports/${id}`} className="foot-sport flex flex-col items-center gap-2 text-center text-xs font-semibold leading-tight sm:text-sm">
                <SportTile sport={id} size={52} />{sportById(id).name}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-10 text-sm">HostMyMatch is a prototype. Real results always show their source.</p>
      </div>
      <p aria-hidden className="foot-name display">{[..."HostMyMatch"].map((c, i) => <span key={i} style={{ "--i": i } as React.CSSProperties}>{c}</span>)}</p>
    </footer>
  );
}
