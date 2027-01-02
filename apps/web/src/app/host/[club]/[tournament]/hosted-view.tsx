"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { TournamentScreen, type SaveResult } from "@/components/tournament-screen";
import type { Tournament } from "@/lib/tournaments";
import { saveResult } from "../../actions";

/** A club's tournament: the same screen as one on this device, saving through the server. */
export function HostedTournamentView({ t, club, canReport, trail, history }: { t: Tournament; club: string; canReport: boolean; trail: ReactNode; history: ReactNode }) {
  const router = useRouter();
  const save: SaveResult = async (key, result, reason) => {
    try {
      const problem = await saveResult(club, t.id, key, result, reason);
      // Somebody else may have changed this match meanwhile: show what is there now.
      if (problem) router.refresh();
      return problem;
    } catch { return "The result could not be sent. Check your connection and try again."; }
  };
  return <TournamentScreen t={t} {...(canReport ? { save } : {})} reasons trail={trail} history={history} />;
}
