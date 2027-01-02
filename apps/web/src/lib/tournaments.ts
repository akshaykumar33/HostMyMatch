// Tournaments kept in this browser (localStorage), read through an external store so React and SSR
// stay consistent. The rules live in the engine, shared with the API; every derived view (brackets,
// tables, Swiss rounds) is worked out from participants + results, never stored.

import { record, recordedOf, type FormatId, type MatchResult, type Participant, type TournamentData, type TournamentSettings } from "@hostmymatch/competition-engine";

export { champion, checkSeries, DEFAULT_SETTINGS, derive, leagueLength, progress, sportOf } from "@hostmymatch/competition-engine";

export type Format = FormatId;
export type Settings = TournamentSettings;

export const FORMATS: { id: Format; name: string; blurb: string; good: string }[] = [
  { id: "single", name: "Single elimination", blurb: "Lose once and you are out.", good: "Fast cups, one-day events" },
  { id: "double", name: "Double elimination", blurb: "Out after two losses, with a losers bracket and grand final.", good: "Esports and fighting games" },
  { id: "roundRobin", name: "Round robin league", blurb: "Everyone plays everyone; the table decides.", good: "Leagues and small groups" },
  { id: "groups", name: "Groups then knockout", blurb: "Round-robin groups, the best go through to a bracket.", good: "World Cup style events" },
  { id: "swiss", name: "Swiss", blurb: "Fixed rounds against players on your score. Nobody is knocked out.", good: "Large opens, chess, card games" },
];

export interface Tournament extends TournamentData {
  id: string;
  name: string;
  game: string;
  createdAt: string;
}

const PALETTE = ["#4f7dff", "#ff5c5c", "#2fbf71", "#b86bff", "#ff9f1c", "#18c2c9", "#ff4fa3", "#9aa7bd", "#e5d24b", "#5ad2ff", "#ff7a45", "#8bd450"];

export function toParticipants(names: string[]): Participant[] {
  return names.map((name, i) => ({
    id: `t${i + 1}`,
    name,
    code: name.replace(/[^\p{L}\p{N}]/gu, "").slice(0, 3).toUpperCase() || `T${i + 1}`,
    color: PALETTE[i % PALETTE.length]!,
  }));
}

// ---------- browser store ----------

const KEY = "hmm:tournaments:v1";
const listeners = new Set<() => void>();
let cached: string | null | undefined;

const read = () => {
  try { return localStorage.getItem(KEY); } catch { return null; }
};

export function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cached = undefined; listener(); } };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(listener); window.removeEventListener("storage", onStorage); };
}

export function getSnapshot(): string {
  if (cached === undefined) cached = read() ?? "[]";
  return cached ?? "[]";
}

export const getServerSnapshot = () => undefined;

export function parseAll(raw: string | undefined): Tournament[] {
  if (!raw) return [];
  try { return JSON.parse(raw) as Tournament[]; } catch { return []; }
}

function write(list: Tournament[]) {
  cached = JSON.stringify(list);
  try { localStorage.setItem(KEY, cached); } catch { /* storage unavailable: keep in memory */ }
  listeners.forEach((l) => l());
}

export function saveTournament(t: Tournament) {
  const list = parseAll(getSnapshot()).filter((x) => x.id !== t.id);
  write([t, ...list]);
}

/** Adds several at once after the person's own, leaving any that are already here untouched. */
export function addTournaments(more: Tournament[]) {
  const list = parseAll(getSnapshot());
  const have = new Set(list.map((t) => t.id));
  write([...list, ...more.filter((t) => !have.has(t.id))]);
}

export function removeTournaments(match: (t: Tournament) => boolean) {
  write(parseAll(getSnapshot()).filter((t) => !match(t)));
}

export function deleteTournament(id: string) {
  write(parseAll(getSnapshot()).filter((x) => x.id !== id));
}

/** Records or (with null) clears one result, and keeps it only if the engine accepts the whole tournament. */
export function recordResult(t: Tournament, key: string, result: MatchResult | null): Tournament {
  const next = { ...t, ...record(t, recordedOf(t), key, result).tournament };
  saveTournament(next);
  return next;
}

export const newId = () => Math.random().toString(36).slice(2, 10);
