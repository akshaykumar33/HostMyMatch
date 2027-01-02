import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "@phosphor-icons/react/dist/ssr";
import { SPORTS } from "@hostmymatch/competition-engine";
import { PageHero } from "@/components/page-hero";
import { SideTag } from "@/components/side-tag";
import { photoForSport } from "@/lib/photos";
import { SportTile } from "@/lib/sport-icons";
import { rulesFor } from "@/lib/sport-info";
import { FORMATS } from "@/lib/tournaments";

const find = (id: string) => SPORTS.find((s) => s.id === id && s.id !== "other");

export function generateStaticParams() {
  return SPORTS.filter((s) => s.id !== "other").map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: PageProps<"/sports/[id]">): Promise<Metadata> {
  const sport = find((await params).id);
  return sport ? { title: `${sport.name} tournaments`, description: `Run a ${sport.name} tournament: formats, rules and scoring.` } : { title: "Sport" };
}

export default async function SportPage({ params }: PageProps<"/sports/[id]">) {
  const sport = find((await params).id);
  if (!sport) notFound();
  const formats = sport.recommendedFormats.map((id) => FORMATS.find((f) => f.id === id)!);
  const gaps = sport.gaps ?? [];

  return (
    <div>
      <PageHero photo={photoForSport(sport.id)} title={sport.name}
        above={<SportTile sport={sport.id} size={72} className="mb-5" />}
        lead={`Run a ${sport.name} event with the right ${sport.terms.table.toLowerCase()}, tie-breaks and results from the first ${sport.terms.match.toLowerCase()}.`}>
        <Link href={`/tournaments/new?sport=${sport.id}`} className="btn btn-lg btn-field">Create a tournament <ArrowRight weight="bold" size={20} aria-hidden /></Link>
      </PageHero>

      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:items-start">
          <section aria-labelledby="formats">
            <h2 id="formats" className="headline text-3xl">Formats that suit it</h2>
            <ul className="mt-5 divide-y divide-line border-y border-line">
              {formats.map((f) => (
                <li key={f.id} className="py-4"><p className="text-lg font-bold">{f.name}</p><p className="text-ink-2">{f.blurb}</p></li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="rules">
            <h2 id="rules" className="headline text-3xl">Rules we apply</h2>
            <ul className="mt-5 grid gap-3">
              {rulesFor(sport).map((r) => <li key={r} className="flex gap-3"><Check weight="bold" size={20} className="mt-0.5 shrink-0 text-accent-text" aria-hidden />{r}</li>)}
            </ul>
            {sport.sides && <p className="mt-5 flex flex-wrap gap-5">{sport.sides.map((s) => <SideTag key={s.name} side={s} />)}</p>}
          </section>
          {gaps.length > 0 && (
            <section aria-labelledby="gaps">
              <h2 id="gaps" className="text-lg font-bold">Not covered yet</h2>
              <ul className="mt-2 grid gap-1 text-ink-2">{gaps.map((g) => <li key={g}>{g}</li>)}</ul>
            </section>
          )}
      </div>
    </div>
  );
}
