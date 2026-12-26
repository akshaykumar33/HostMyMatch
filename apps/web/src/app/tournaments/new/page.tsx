import type { Metadata } from "next";
import { Photo } from "@/components/photo";
import { CreateTournament } from "./create-tournament";

export const metadata: Metadata = { title: "Create tournament" };

export default function NewTournamentPage() {
  return (
    <>
      <header className="relative isolate overflow-hidden border-b border-line">
        <Photo photo="arena" fade="left" priority />
        <div className="relative mx-auto max-w-5xl px-4 pb-10 pt-16 sm:px-8">
          <h1 className="headline text-6xl text-white sm:text-8xl">Create a tournament</h1>
          <p className="mt-3 max-w-[52ch] text-chalk/85">Pick the sport, the format and who is playing. Results can go in the moment it is created.</p>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-4 pb-16 sm:px-8">
        <CreateTournament />
      </div>
    </>
  );
}
