import { Suspense } from "react";
import { TournamentView } from "./tournament-view";

export default function TournamentPage() {
  return (
    <Suspense fallback={<p className="px-8 py-10 text-ink-3">Loading tournament…</p>}>
      <TournamentView />
    </Suspense>
  );
}
