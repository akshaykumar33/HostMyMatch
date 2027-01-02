import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Bracket } from "@/components/bracket";
import { PageHero } from "@/components/page-hero";
import { Podium } from "@/components/podium";
import { paris, parisEvent, parisEvents } from "@/lib/paris-2024";
import { formatDate } from "@/lib/world-cup-2022";

type Props = PageProps<"/c/paris-2024-badminton/[event]">;

export const generateStaticParams = () => parisEvents.map((e) => ({ event: e.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = parisEvent((await params).event);
  return { title: e ? `${e.name}, Paris 2024 badminton` : "Paris 2024 badminton" };
}

export default async function ParisEventPage({ params }: Props) {
  const e = parisEvent((await params).event);
  if (!e) notFound();
  const base = `/c/${paris.slug}`;
  const { third } = e;
  const bronzeLoser = third.homeTeam.id === e.bronze.id ? third.awayTeam : third.homeTeam;
  const bronzeIsHome = bronzeLoser.id !== third.homeTeam.id;
  const byes = e.state.rounds[0]!.some((m) => m.status === "bye");

  return (
    <>
      <PageHero title={e.name} lead={`Paris 2024 badminton, ${formatDate(e.startsOn)} to ${formatDate(e.endsOn)}. ${e.players} players from ${e.nations} countries.`}
        above={<nav aria-label="Breadcrumb" className="mb-4 text-sm"><Link href="/explore" className="underline-offset-4 hover:underline">Explore</Link> <span aria-hidden>/</span> <Link href={base} className="underline-offset-4 hover:underline">Paris 2024</Link> <span aria-hidden>/</span> {e.name}</nav>} />

      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <nav aria-label="Events" className="mt-8">
          <ul className="flex flex-wrap gap-2">
            {parisEvents.map((x) => (
              <li key={x.slug}><Link href={`${base}/${x.slug}`} aria-current={x.slug === e.slug ? "page" : undefined} className={`btn ${x.slug === e.slug ? "btn-accent" : "btn-quiet"}`}>{x.name}</Link></li>
            ))}
          </ul>
        </nav>

        <section aria-labelledby="medals" className="mt-10 max-w-xl">
          <h2 id="medals" className="headline text-3xl">Medals</h2>
          <Podium event={e} className="card mt-4 p-5" />
          <p className="mt-4 text-ink-2">
            {third.walkover
              ? <>Bronze went to {e.bronze.name} by walkover, because {bronzeLoser.name} was injured in the semi-final.</>
              : <>{e.bronze.name} beat {bronzeLoser.name} for bronze, {third.games.map((g) => (bronzeIsHome ? g : [g[1], g[0]]).join("–")).join(", ")}.</>}
          </p>
        </section>

        <section aria-labelledby="bracket" className="mt-12">
          <h2 id="bracket" className="headline text-3xl">Knockout stage</h2>
          <p className="mb-5 mt-2 max-w-[65ch] text-ink-2">
            The numbers are games won. Select a match for the score of each game.
            {byes && " A bye means the winner of that group went straight to the quarter-finals."}
          </p>
          <Bracket state={e.state} hrefFor={(m) => `${base}/${e.slug}/m/${m.id}`} />
        </section>

        <p className="mt-10 max-w-[75ch] text-sm text-ink-3">
          Results from <a href={e.source} className="underline underline-offset-4 hover:text-ink">Wikipedia</a>, checked on {formatDate(paris.verifiedOn)}.
          The HostMyMatch engine builds the bracket from the draw and these results. Group matches are not included.
        </p>
      </div>
    </>
  );
}
