import type { Metadata } from "next";
import { TournamentList } from "./tournament-list";

export const metadata: Metadata = { title: "Tournaments" };

export default function TournamentsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
      <TournamentList />
    </div>
  );
}
