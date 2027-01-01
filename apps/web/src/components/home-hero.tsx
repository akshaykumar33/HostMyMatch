"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { sportById } from "@hostmymatch/competition-engine";
import { FieldArt } from "@/components/field-art";
import { Flip } from "@/components/flip";
import { HeroCanvas } from "@/components/hero3d/hero-canvas";
import { SideTag } from "@/components/side-tag";
import { useAppearance, usePageTheme } from "@/lib/appearance";
import { SportIcon } from "@/lib/sport-icons";
import type { ThemeId } from "@/lib/themes";

// Invented matches, labelled as examples on screen. Badminton uses 15-point games (BWF, from 4 January 2027).
const SCENES: { theme: ThemeId; sport: string; event: string; state: string; rows: [string, (number | string)[]][] }[] = [
  { theme: "court", sport: "badminton", event: "Women's singles, semi-final", state: "Game 3, first to 15", rows: [["Asha Rao", [15, 12, 11]], ["Lena Holm", [11, 15, 8]]] },
  { theme: "mat", sport: "karate", event: "Kumite, final", state: "1:12 left", rows: [["Noor Haddad", [4]], ["Mika Sato", [2]]] },
  { theme: "stadium", sport: "football", event: "Quarter-final", state: "67 minutes", rows: [["River Town", [2]], ["Hill Athletic", [1]]] },
  { theme: "arena", sport: "esports", event: "Upper bracket final", state: "Map 3 of 3", rows: [["Night Owls", [1]], ["Iron Lotus", [1]]] },
  { theme: "board", sport: "chess", event: "Swiss, round 5", state: "Board 1, finished", rows: [["Kiran Das", [1]], ["Mira Novak", [0]]] },
];

/** The opening screen. Picking a sport re-dresses the whole page: that is the product in one gesture. */
export function HomeHero() {
  const { theme } = useAppearance();
  const [picked, setPicked] = useState<ThemeId>();
  usePageTheme(picked);
  const worn = picked ?? theme;
  const scene = SCENES.find((s) => s.theme === worn) ?? SCENES[0]!;
  const sport = sportById(scene.sport);

  return (
    <>
      {/* ---------- the opening: three words, and a shuttle flying across them ---------- */}
      <section className="relative isolate flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden bg-field text-field-ink transition-colors duration-500">
        <div aria-hidden className="hero-light absolute inset-0 -z-10" />
        <div className="relative flex flex-1 flex-col px-4 pb-[24svh] pt-8 sm:px-6 lg:px-10 lg:pb-[22svh] lg:pt-[7svh]">
          <h1 className="headline hero-words">
            <span className="hero-line"><span data-drift className="inline-block">Host.</span> <span data-drift className="inline-block">Play.</span></span>{" "}
            <span className="hero-line lg:text-right"><span data-drift className="inline-block">Compete.</span></span>
          </h1>
          <div className="relative z-20 mt-auto pt-8 lg:ml-auto lg:w-[30rem]">
            <p className="anim-rise max-w-[36ch] text-lg sm:text-xl" style={{ animationDelay: "80ms" }}>
              We run the draws, brackets, tables and scores for every sport, each by its own rules.
            </p>
            <div className="anim-rise mt-6 flex flex-wrap gap-3" style={{ animationDelay: "160ms" }}>
              <Link href={`/tournaments/new${picked ? `?sport=${sport.id}` : ""}`} className="btn btn-lg btn-field">Create a tournament <ArrowRight size={20} aria-hidden /></Link>
              <Link href="/tournaments" className="btn btn-lg btn-field-quiet">My tournaments</Link>
            </div>
          </div>
        </div>
        <HeroCanvas />
      </section>

      {/* ---------- one tool, every sport: picking one re-dresses the page ---------- */}
      <section aria-labelledby="try-title" className="relative z-20 -mt-10 rounded-t-[2.5rem] bg-ground px-4 py-14 sm:px-6 sm:py-20">
        <div className="relative isolate mx-auto grid max-w-7xl gap-8 overflow-hidden rounded-[2rem] bg-field p-5 text-field-ink transition-colors duration-500 sm:p-10 lg:grid-cols-[1.15fr_1fr] lg:items-center">
          <div className="surface-art absolute inset-0 -z-10">
            <FieldArt theme={scene.theme} className="absolute right-[-45%] top-[58%] w-[150%] -translate-y-1/2 lg:right-[-8%] lg:top-1/2 lg:w-[88%]" />
          </div>
          <div className="min-w-0">
            <h2 id="try-title" className="headline text-4xl sm:text-6xl">Every sport has its own look and rules</h2>
            <p className="mt-4 max-w-[40ch] text-lg">Pick one and watch this page change.</p>
            <fieldset className="mt-7">
              <legend className="chip mb-2 bg-field px-2 py-0.5 text-sm font-semibold">See it for your sport</legend>
              <div className="flex flex-wrap gap-2">
                {SCENES.map((s) => (
                  <label key={s.theme} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-current bg-field px-3.5 text-sm font-semibold transition-colors has-[:checked]:bg-field-ink has-[:checked]:text-field has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-field-ink">
                    <input type="radio" name="scene" checked={worn === s.theme} onChange={() => setPicked(s.theme)} className="sr-only" />
                    <SportIcon sport={s.sport} size={18} /> {sportById(s.sport).name}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
          <div className="min-w-0">
            <div className="card p-5 text-ink shadow-2xl sm:p-6" aria-live="polite">
              <div className="flex items-start justify-between gap-3">
                <div>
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
      </section>
    </>
  );
}
