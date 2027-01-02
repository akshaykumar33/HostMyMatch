"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { InvalidResultError } from "@hostmymatch/competition-engine";
import { TournamentScreen, type SaveResult } from "@/components/tournament-screen";
import { deleteTournament, recordResult, type Tournament } from "@/lib/tournaments";
import { useTournaments } from "@/lib/use-tournaments";

/** A tournament kept in this browser. */
export function TournamentView() {
  const { id } = useParams<{ id: string }>();
  const list = useTournaments();
  const t = list?.find((x) => x.id === id);

  if (list === null) return <p className="px-8 py-10 text-ink-3">Loading tournament…</p>;
  if (!t) {
    return (
      <div className="px-8 py-16">
        <h1 className="display text-3xl">Tournament not found</h1>
        <p className="mt-2 text-ink-2">It may have been deleted, or it was created in another browser.</p>
        <Link href="/tournaments" className="mt-6 inline-block font-semibold text-accent-text underline underline-offset-4">Back to tournaments</Link>
      </div>
    );
  }

  const save: SaveResult = async (key, result) => {
    try { recordResult(t, key, result); return null; }
    catch (e) { return e instanceof InvalidResultError || e instanceof RangeError ? e.message : "That result conflicts with later results. Clear the later matches first."; }
  };
  return <TournamentScreen t={t} save={save} after={<DangerZone t={t} />} />;
}

function DangerZone({ t }: { t: Tournament }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  return (
    <div className="mt-10 rounded-card border border-danger/40 p-4">
      <p className="font-semibold">Delete this tournament</p>
      <p className="text-sm text-ink-3">Removes it and every result from this browser. This cannot be undone.</p>
      {confirming ? (
        <div className="mt-3 flex gap-2">
          <button onClick={() => { deleteTournament(t.id); router.push("/tournaments"); }} className="btn bg-danger text-sm text-ground">Delete {t.name}</button>
          <button onClick={() => setConfirming(false)} className="btn btn-quiet text-sm">Keep it</button>
        </div>
      ) : (
        <button onClick={() => setConfirming(true)} className="btn btn-danger mt-3 text-sm">Delete tournament</button>
      )}
    </div>
  );
}
