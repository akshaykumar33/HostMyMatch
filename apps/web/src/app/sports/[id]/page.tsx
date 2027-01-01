import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { SPORTS } from "@hostmymatch/competition-engine";
import { PageHero } from "@/components/page-hero";
import { PageTheme } from "@/components/page-theme";
import { Photo } from "@/components/photo";
import { SideTag } from "@/components/side-tag";
import { photoForSport } from "@/lib/photos";
import { SportIcon } from "@/lib/sport-icons";
import { rulesFor } from "@/lib/sport-info";
import { themeForFamily } from "@/lib/themes";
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
  const theme = themeForFamily(sport.family);
  const formats = sport.recommendedFormats.map((id) => FORMATS.find((f) => f.id === id)!);
  const gaps = sport.gaps ?? [];

  return (
    <div data-theme={theme}>
      <PageTheme theme={theme} />
      <PageHero theme={theme} title={sport.name}
        above={<SportIcon sport={sport.id} size={52} className="mb-5" />}
        lead={`Run a ${sport.name} event with the right ${sport.terms.table.toLowerCase()}, tie-breaks and results from the first ${sport.terms.match.toLowerCase()}.`}>
        <Link href={`/tournaments/new?sport=${sport.id}`} className="btn btn-lg btn-field">Create a tournament <ArrowRight size={20} aria-hidden /></Link>
      </PageHero>

      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="grid content-start gap-12">
          <section aria-labelledby="formats">
            <h2 id="formats" className="headline text-4xl">Formats that suit it</h2>
            <ul className="mt-5 divide-y divide-line border-y border-line">
              {formats.map((f) => (
                <li key={f.id} className="py-4"><p className="text-lg font-bold">{f.name}</p><p className="text-ink-2">{f.blurb}</p></li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="rules">
            <h2 id="rules" className="headline text-4xl">Rules we apply</h2>
            <ul className="mt-5 grid gap-3">
              {rulesFor(sport).map((r) => <li key={r} className="flex gap-3"><Check size={20} className="mt-0.5 shrink-0 text-accent-text" aria-hidden />{r}</li>)}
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
        <div className="relative min-h-80 overflow-hidden rounded-card lg:min-h-full">
          <Photo photo={photoForSport(sport.id)} fade="none" sizes="(min-width:1024px) 45vw, 100vw" />
        </div>
      </div>
    </div>
  );
}
