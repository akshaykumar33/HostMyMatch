"use server";

import { revalidatePath } from "next/cache";
import type { MatchResult, TournamentSettings } from "@hostmymatch/competition-engine";
import { ApiError, api } from "@/lib/auth";

const words = (e: unknown) =>
  !(e instanceof ApiError) ? "The result could not be sent. Check your connection and try again."
  : e.status === 401 ? "Your sign-in ran out. Open this page again to carry on."
  : e.status === 403 ? "Your role in this club does not allow that."
  : e.message;

const part = encodeURIComponent;

/** Sends one result to the API, which checks the person, the club and the score. Null means it is saved. */
export async function saveResult(club: string, id: string, matchKey: string, result: MatchResult | null, reason?: string): Promise<string | null> {
  const path = `/orgs/${part(club)}/tournaments/${part(id)}/results`;
  try {
    if (result) await api(path, { method: "POST", body: { matchKey, home: result.home, away: result.away, ...(result.penalties ? { penalties: result.penalties } : {}), ...(result.retired ? { retired: result.retired } : {}), ...(result.walkover ? { walkover: true } : {}), ...(reason ? { reason } : {}) } });
    else await api(`${path}/clear`, { method: "POST", body: { matchKey, reason: reason ?? "" } });
  } catch (e) {
    return words(e);
  }
  revalidatePath("/host", "layout");
  return null;
}

export interface NewTournament { name: string; game: string; sport: string; format: string; settings: TournamentSettings; entrants: string[] }

export async function createInClub(club: string, t: NewTournament): Promise<{ href: string } | { error: string }> {
  try {
    const { id } = await api<{ id: string }>(`/orgs/${part(club)}/tournaments`, { method: "POST", body: { ...t, settings: { ...t.settings } } });
    revalidatePath("/host", "layout");
    return { href: `/host/${club}/${id}` };
  } catch (e) {
    return { error: words(e) };
  }
}
