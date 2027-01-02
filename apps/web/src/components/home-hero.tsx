"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { sportById } from "@hostmymatch/competition-engine";
import { FieldArt } from "@/components/field-art";
import { Flip } from "@/components/flip";
import { Photo } from "@/components/photo";
import { SideTag } from "@/components/side-tag";
import { photoForSport, type PhotoKey } from "@/lib/photos";
import { SportIcon, SportTile } from "@/lib/sport-icons";
import type { ThemeId } from "@/lib/themes";

// Invented matches, labelled as examples on screen. Badminton uses 15-point games (BWF, from 4 January 2027).
const SCENES: { theme: ThemeId; sport: string; event: string; state: string; rows: [string, (number | string)[]][] }[] = [
  { theme: "court", sport: "badminton", event: "Women's singles, semi-final", state: "Game 3, first to 15", rows: [["Asha Rao", [15, 12, 11]], ["Lena Holm", [11, 15, 8]]] },
  { theme: "mat", sport: "karate", event: "Kumite, final", state: "1:12 left", rows: [["Noor Haddad", [4]], ["Mika Sato", [2]]] },
  { theme: "stadium", sport: "football", event: "Quarter-final", state: "67 minutes", rows: [["River Town", [2]], ["Hill Athletic", [1]]] },
  { theme: "arena", sport: "esports", event: "Upper bracket final", state: "Map 3 of 3", rows: [["Night Owls", [1]], ["Iron Lotus", [1]]] },
  { theme: "board", sport: "chess", event: "Swiss, round 5", state: "Board 1, finished", rows: [["Kiran Das", [1]], ["Mira Novak", [0]]] },
];

const HERO_PHOTOS: PhotoKey[] = ["badminton", "karate", "football"];

/** The opening screen, and an example match for the sport you pick. */
export function HomeHero() {
  const [picked, setPicked] = useState<ThemeId>(SCENES[0]!.theme);
  // On a slow phone a sport can be picked before this code has loaded: take over the choice already made.
  const adopt = useCallback((el: HTMLFieldSetElement | null) => {
    const early = el?.querySelector<HTMLInputElement>("input:checked")?.value;
    if (early) setPicked(early as ThemeId);
  }, []);
  const scene = SCENES.find((s) => s.theme === picked) ?? SCENES[0]!;
  const sport = sportById(scene.sport);

  return (
    <>
      {/* ---------- the opening: what it is on one side, three photos on the other ---------- */}
      <section className="relative isolate overflow-hidden bg-field text-field-ink">
        <div className="mx-auto grid max-w-7xl gap-9 px-4 pb-10 pt-10 sm:px-6 lg:min-h-[min(40rem,calc(100svh-4rem))] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center lg:gap-14 lg:py-12">
          <div className="min-w-0">
          <h1 className="headline hero-words"><span>Host.</span> <span>Play.</span> <span>Compete.</span></h1>
          <div className="lg:max-w-xl">
            <p className="anim-rise mt-5 max-w-[36ch] text-lg" style={{ animationDelay: "80ms" }}>
              We run the draws, brackets, tables and scores for every sport, each by its own rules.
            </p>
            <div className="anim-rise mt-6 flex flex-wrap gap-3" style={{ animationDelay: "160ms" }}>
              <Link href="/tournaments/new" className="btn btn-lg btn-field">Create a tournament <ArrowRight weight="bold" size={20} aria-hidden /></Link>
              <Link href="/explore" className="btn btn-lg btn-field-quiet">Explore tournaments</Link>
            </div>
          </div>
          </div>
          <div className="grid h-80 grid-cols-[1.5fr_1fr] grid-rows-2 gap-3 sm:h-[26rem] sm:gap-4 lg:h-[30rem]">
            {HERO_PHOTOS.map((p, i) => (
              <div key={p} className={`anim-rise relative overflow-hidden rounded-card ${i === 0 ? "row-span-2" : ""}`} style={{ animationDelay: `${120 + i * 90}ms` }}>
                <Photo photo={p} fade="none" priority={i === 0} sizes={i === 0 ? "(min-width:1024px) 32vw, 60vw" : "(min-width:1024px) 21vw, 40vw"} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- one tool, every sport: picking one shows its rules on the same card ---------- */}
      <section aria-labelledby="try-title" className="px-4 py-14 sm:px-6">
        <div className="relative isolate mx-auto grid max-w-7xl gap-8 overflow-hidden rounded-card bg-field p-5 text-field-ink sm:p-10 lg:grid-cols-[1.15fr_1fr] lg:items-center">
          <div className="surface-art absolute inset-0 -z-10">
            <FieldArt theme={scene.theme} className="absolute right-[-45%] top-[58%] w-[150%] -translate-y-1/2 lg:right-[-8%] lg:top-1/2 lg:w-[88%]" />
          </div>
          <div className="min-w-0">
            <h2 id="try-title" className="headline text-3xl sm:text-4xl">Every sport keeps its own rules</h2>
            <p className="mt-4 max-w-[40ch] text-lg">Pick one to see how a match is scored.</p>
            <fieldset ref={adopt} className="mt-7">
              <legend className="chip mb-2 bg-field px-2 py-0.5 text-sm font-semibold">See it for your sport</legend>
              <div className="flex flex-wrap gap-2">
                {SCENES.map((s) => (
                  <label key={s.theme} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-current bg-field px-3.5 text-sm font-semibold transition-colors has-[:checked]:bg-field-ink has-[:checked]:text-field has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-field-ink">
                    <input type="radio" name="scene" value={s.theme} checked={picked === s.theme} onChange={() => setPicked(s.theme)} className="sr-only" />
                    <SportIcon sport={s.sport} size={18} /> {sportById(s.sport).name}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
          <div className="min-w-0">
            <div className="card overflow-hidden text-ink shadow-2xl" aria-live="polite">
              <div className="relative h-36 sm:h-44"><Photo key={scene.sport} photo={photoForSport(scene.sport)} fade="none" sizes="(min-width:1024px) 45vw, 100vw" /></div>
              <div className="p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <SportTile sport={scene.sport} size={48} />
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{sport.name}</p>
                  <p className="text-sm text-ink-2">{scene.event}</p>
                </div>
                <span className="chip bg-surface-2 px-2.5 py-1 text-xs font-semibold text-ink-2">Example</span>
              </div>
              <ul className="mt-5 grid gap-3">
                {scene.rows.map(([name, scores], i) => (
                  <li key={i} className="flex items-center justify-between gap-3">
                    <span className="min-w-0">
                      {sport.sides?.[i] && <span className="block text-ink-2"><SideTag side={sport.sides[i]} /></span>}
                      <span className="block truncate text-lg font-semibold sm:text-xl">{name}</span>
                    </span>
                    <span className="score flex shrink-0 items-baseline gap-3">
                      {scores.map((n, g) => (
                        <span key={g} className={g === scores.length - 1 ? "min-w-[1.1em] text-right text-5xl text-accent-text sm:text-6xl" : "text-2xl text-ink-2"}><Flip value={n} /></span>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 border-t border-line pt-3 text-sm text-ink-2">{scene.state}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
