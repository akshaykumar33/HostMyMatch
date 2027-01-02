import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { assemble, type MatchResult, type Participant, type TournamentSettings } from "@hostmymatch/competition-engine";
import { can, isRole, type Role } from "@hostmymatch/authorization";
import { CLUBS, PEOPLE } from "@hostmymatch/demo-data";
import { ApiError, api, getSession, hasExpiredSession } from "./auth";
import { exampleTournaments } from "./examples";
import { DEFAULT_SETTINGS, progress, type Format, type Tournament } from "./tournaments";

// What the host area shows: the signed-in person's clubs from the API, or the invented example clubs
// for a visitor. The API decides what a role may do; the flags here only decide which buttons to draw.

export interface TournamentRow { id: string; name: string; game: string; format: Format; sport: string | null; entrants: number; played: number; total: number }
export interface Club { id: string; name: string; role: Role; tournaments: TournamentRow[] | null }
export interface Person { id: string; name: string; email: string; role: Role }
export interface Activity { id: string; matchKey: string; payload: MatchResult | { cleared: true }; reason: string | null; corrected: boolean; at: string; by: string }

export type Workspace =
  | { kind: "example"; clubs: Club[] }
  | { kind: "account"; name: string; clubs: Club[] }
  | { kind: "down" };

const examples = () => new Map(exampleTournaments(Date.now()).map((t) => [t.id.replace(/^example-/, ""), t]));
const exampleClub = (slug: string) => CLUBS.find((c) => c.slug === `demo-${slug}`);

async function exampleClubs(): Promise<Club[]> {
  await connection();
  const all = examples();
  return CLUBS.map((c) => ({
    id: c.slug.replace(/^demo-/, ""), name: c.name, role: "scorer",
    tournaments: c.tournaments.map((id) => {
      const t = all.get(id)!;
      return { id, name: t.name, game: t.game, format: t.format, sport: t.sport ?? null, entrants: t.participants.length, ...progress(t) };
    }),
  }));
}

/** Sends an expired session to be renewed; anything else that fails is the API being out of reach. */
async function renew(next: string) {
  if (await hasExpiredSession()) redirect(`/auth/refresh?next=${encodeURIComponent(next)}`);
}

export const getWorkspace = cache(async (): Promise<Workspace> => {
  const session = await getSession();
  if (!session) {
    await renew("/host");
    return { kind: "example", clubs: await exampleClubs() };
  }
  try {
    const me = await api<{ user: { name: string }; organizations: { id: string; name: string; role: Role }[] }>("/me");
    const clubs = await Promise.all(me.organizations.map(async (o): Promise<Club> => ({
      id: o.id, name: o.name, role: o.role, tournaments: await api<TournamentRow[]>(`/orgs/${o.id}/tournaments`).catch(() => null),
    })));
    return { kind: "account", name: me.user.name, clubs };
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) redirect("/auth/refresh?next=/host");
    if (e instanceof ApiError && e.status === 403) redirect("/account"); // explains how to confirm the email address
    return { kind: "down" };
  }
});

export async function getPeople(club: Club): Promise<Person[]> {
  const example = exampleClub(club.id);
  if (example) return example.members.map((m) => { const p = PEOPLE.find((x) => x.email === m.email)!; return { id: p.id, name: `${p.first} ${p.last}`, email: p.email, role: m.role }; });
  return can(club.role, "member.list") ? api<Person[]>(`/orgs/${club.id}/members`).catch(() => []) : [];
}

export interface HostedTournament { t: Tournament; club: { id: string; name: string }; canReport: boolean; activity: Activity[] | null }

type Loaded = {
  id: string; name: string; game: string; format: Format; sport: string | null; settings: Partial<TournamentSettings>; created_at: string;
  entrants: Participant[]; results: { matchKey: string; payload: MatchResult }[]; organization: { id: string; name: string }; role: string;
};

/** One club tournament, or null when it does not exist for this person. */
export async function getHosted(club: string, id: string): Promise<HostedTournament | null> {
  const example = exampleClub(club);
  await connection();
  if (example) {
    const t = example.tournaments.includes(id) ? examples().get(id) : undefined;
    return t ? { t, club: { id: club, name: example.name }, canReport: false, activity: null } : null;
  }
  if (!(await getSession())) {
    await renew(`/host/${club}/${id}`);
    redirect(`/account?next=${encodeURIComponent(`/host/${club}/${id}`)}`);
  }
  try {
    const path = `/orgs/${club}/tournaments/${id}`;
    const [x, activity] = await Promise.all([api<Loaded>(path), api<Activity[]>(`${path}/activity`)]);
    const settings = { ...DEFAULT_SETTINGS, ...x.settings };
    const data = assemble({ format: x.format, ...(x.sport ? { sport: x.sport } : {}), settings, participants: x.entrants }, Object.fromEntries(x.results.map((r) => [r.matchKey, r.payload])));
    return { t: { ...data, id: x.id, name: x.name, game: x.game, createdAt: x.created_at }, club: x.organization, canReport: isRole(x.role) && can(x.role, "result.report"), activity };
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

/** Clubs the signed-in person may create tournaments in. Empty for visitors, or when the API is out of reach. */
export async function clubsToHostIn(): Promise<{ id: string; name: string }[]> {
  if (!(await getSession())) return [];
  try {
    const me = await api<{ organizations: { id: string; name: string; role: Role }[] }>("/me");
    return me.organizations.filter((o) => can(o.role, "tournament.create")).map(({ id, name }) => ({ id, name }));
  } catch { return []; }
}
