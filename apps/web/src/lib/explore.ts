import type { SportProfile } from "@hostmymatch/competition-engine";
import type { Status } from "@/components/status-chip";
import { FORMATS, type Format } from "./tournaments";

/** One line in the explorer, whether it is a real competition or a tournament on this device. */
export interface Listing {
  href: string;
  name: string;
  sport: SportProfile["id"];
  /** The sport or game as the host typed it, when it is not one we know. */
  game?: string;
  format: Format;
  status: Status;
  /** ISO date used for sorting: when it ended, or when it was created. */
  date: string;
  when: string;
  place?: string;
  entrants: number;
  entrantWord: string;
  winner?: string;
  /** Everyone taking part, so a search for a player finds their event. */
  people: string[];
  kind: "real" | "own" | "example";
}

export const SORTS = [
  { id: "newest", name: "Newest first" },
  { id: "oldest", name: "Oldest first" },
  { id: "name", name: "Name, A to Z" },
  { id: "size", name: "Most entrants" },
] as const;
export type Sort = (typeof SORTS)[number]["id"];

export const STATUSES: { id: Status; name: string }[] = [
  { id: "live", name: "In progress" }, { id: "upcoming", name: "Upcoming" }, { id: "finished", name: "Finished" },
];

export interface Filters { q: string; sport: string; format: string; status: string; sort: Sort }
export const NO_FILTERS: Filters = { q: "", sport: "", format: "", status: "", sort: "newest" };

/** Reads filters from a link. Anything unknown is ignored, so an old or mistyped link still works. */
export function readFilters(get: (key: string) => string | null, sports: readonly { id: string }[]): Filters {
  const pick = (key: string, allowed: readonly { id: string }[]) => {
    const v = get(key) ?? "";
    return allowed.some((a) => a.id === v) ? v : "";
  };
  return {
    q: (get("q") ?? "").slice(0, 100), sport: pick("sport", sports), format: pick("format", FORMATS), status: pick("status", STATUSES),
    sort: (pick("sort", SORTS) || "newest") as Sort,
  };
}

export function writeFilters(f: Filters): string {
  const out = new URLSearchParams();
  for (const key of ["q", "sport", "format", "status", "sort"] as const) if (f[key] && f[key] !== NO_FILTERS[key]) out.set(key, f[key]);
  const s = out.toString();
  return s ? `?${s}` : "";
}

/** Lower case without accents, so "marin" finds Carolina Marín. */
const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function search(all: readonly Listing[], f: Filters, sportName: (id: string) => string): Listing[] {
  const words = plain(f.q).split(/\s+/).filter(Boolean);
  const hits = all.filter((l) => {
    if (f.sport && l.sport !== f.sport) return false;
    if (f.format && l.format !== f.format) return false;
    if (f.status && l.status !== f.status) return false;
    if (!words.length) return true;
    const text = plain([l.name, sportName(l.sport), l.game, l.place, ...l.people].filter(Boolean).join(" "));
    return words.every((w) => text.includes(w));
  });
  const by: Record<Sort, (a: Listing, b: Listing) => number> = {
    newest: (a, b) => b.date.localeCompare(a.date),
    oldest: (a, b) => a.date.localeCompare(b.date),
    name: (a, b) => a.name.localeCompare(b.name),
    size: (a, b) => b.entrants - a.entrants,
  };
  return hits.sort(by[f.sort]);
}
