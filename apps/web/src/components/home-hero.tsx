"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { sportById } from "@hostmymatch/competition-engine";
import { FieldArt } from "@/components/field-art";
import { Flip } from "@/components/flip";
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
    <section className="relative isolate overflow-hidden bg-field text-field-ink transition-colors duration-500">
      <div className="field-fade art-hero absolute inset-0 -z-10">
        <FieldArt className="field-tilt absolute right-[var(--art-right)] top-[var(--art-top)] w-[var(--art-w)] -translate-y-1/2 lg:right-[var(--art-right-lg)] lg:top-[var(--art-top-lg)] lg:w-[var(--art-w-lg)]" />
      </div>
      <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-10 pt-12 sm:px-6 sm:pt-20 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[1.35fr_1fr] lg:items-end lg:pb-16">
        <div className="min-w-0">
          <h1 className="headline anim-rise text-[clamp(3.25rem,9vw,8rem)]">
            Host. <span className="block">Play.</span> <span className="block">Compete.</span>
          </h1>
          <p className="anim-rise mt-5 max-w-[42ch] text-lg sm:text-xl" style={{ animationDelay: "80ms" }}>
            We run the draws, brackets, tables and scores for every sport, each by its own rules.
          </p>
          <div className="anim-rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: "160ms" }}>
            <Link href={`/tournaments/new${picked ? `?sport=${sport.id}` : ""}`} className="btn btn-lg btn-field">Create a tournament <ArrowRight size={20} aria-hidden /></Link>
            <Link href="/tournaments" className="btn btn-lg btn-field-quiet">My tournaments</Link>
          </div>
        </div>

        <div className="anim-rise min-w-0" style={{ animationDelay: "240ms" }}>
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
          <fieldset className="mt-5">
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
      </div>
    </section>
  );
}
