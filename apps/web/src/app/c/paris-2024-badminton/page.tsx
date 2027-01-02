import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { PageHero } from "@/components/page-hero";
import { Podium } from "@/components/podium";
import { paris, parisEvents } from "@/lib/paris-2024";
import { formatDate } from "@/lib/world-cup-2022";

export const metadata: Metadata = { title: "Paris 2024 badminton", description: "Medals, knockout draws and every game score from the badminton events at the Paris 2024 Olympics." };

export default function ParisPage() {
  return (
    <>
      <PageHero title="Paris 2024 badminton" lead={`Five Olympic events at ${paris.venue}, ${formatDate(paris.startsOn)} to ${formatDate(paris.endsOn)}.`}
        above={<nav aria-label="Breadcrumb" className="mb-4 text-sm"><Link href="/explore" className="underline-offset-4 hover:underline">Explore</Link> <span aria-hidden>/</span> Paris 2024</nav>} />
      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {parisEvents.map((e) => (
            <li key={e.slug} className="card flex flex-col p-5">
              <h2 className="headline text-2xl">{e.name}</h2>
              <p className="mt-1 text-sm text-ink-2">{e.players} players from {e.nations} countries</p>
              <Podium event={e} className="mt-5" />
              <div className="mt-auto pt-6">
                <Link href={`/c/${paris.slug}/${e.slug}`} className="btn btn-quiet max-w-full whitespace-normal text-left">{e.name} bracket <ArrowRight weight="bold" size={18} aria-hidden /></Link>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-10 text-sm text-ink-3">Results from Wikipedia, checked on {formatDate(paris.verifiedOn)}. Each event links to its own source.</p>
      </div>
    </>
  );
}
