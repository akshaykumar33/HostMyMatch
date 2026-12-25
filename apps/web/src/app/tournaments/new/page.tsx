import type { Metadata } from "next";
import { CreateTournament } from "./create-tournament";

export const metadata: Metadata = { title: "Create tournament" };

export default function NewTournamentPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
      <h1 className="display text-5xl font-black">Create tournament</h1>
      <p className="mt-2 text-ink-2">Every format is run by the same tested engine. You can report results as soon as it is created.</p>
      <CreateTournament />
    </div>
  );
}
