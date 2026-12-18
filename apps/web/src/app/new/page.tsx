import type { Metadata } from "next";
import { KnockoutBuilder } from "./knockout-builder";

export const metadata: Metadata = { title: "Run your own knockout" };

export default function NewKnockoutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <p className="text-sm font-medium text-brand">Single elimination</p>
      <h1 className="display mt-2 text-5xl font-extrabold uppercase leading-[0.95]">Run your own knockout</h1>
      <p className="mt-3 max-w-[60ch] text-ink-2">
        Your teams, your results. The bracket, byes and advancement come from the same tested engine that replays the
        2022 World Cup.
      </p>
      <div className="mt-8">
        <KnockoutBuilder />
      </div>
    </div>
  );
}
