import type { Metadata } from "next";
import { KnockoutBuilder } from "./knockout-builder";

export const metadata: Metadata = { title: "Run your own knockout" };

export default function NewKnockoutPage() {
  return (
    <div>
      <section className="bg-cobalt text-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <h1 className="anim-rise display text-[clamp(3rem,8vw,6.5rem)] font-black">Run your own knockout</h1>
          <p className="anim-rise mt-4 max-w-[52ch] text-lg text-white/85" style={{ animationDelay: "120ms" }}>
            Type your teams, get the draw, report the scores. The bracket, byes and every winner come from the same
            tested engine that replays the 2022 World Cup.
          </p>
        </div>
      </section>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <KnockoutBuilder />
      </div>
    </div>
  );
}
