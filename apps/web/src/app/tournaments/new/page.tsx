import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { CreateTournament } from "./create-tournament";

export const metadata: Metadata = { title: "Create tournament" };

export default function NewTournamentPage() {
  return (
    <>
      <PageHero title="Create a tournament" lead="Pick the sport, the format and who is playing. Results can go in the moment it is created." />
      <div className="mx-auto max-w-5xl px-4 pb-16 sm:px-8">
        <CreateTournament />
      </div>
    </>
  );
}
