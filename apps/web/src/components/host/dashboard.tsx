import Link from "next/link";
import type { Icon } from "@phosphor-icons/react";
import { ArrowRight, CalendarDots, Pulse, Trophy, UsersThree } from "@phosphor-icons/react/dist/ssr";
import { sportById } from "@hostmymatch/competition-engine";
import { Photo } from "@/components/photo";
import { statusOf } from "@/components/status-chip";
import { photoForSport } from "@/lib/photos";
import { SportTile } from "@/lib/sport-icons";
import { FORMATS } from "@/lib/tournaments";
import type { Club, TournamentRow } from "@/lib/workspace";

type Row = TournamentRow & { club: string; clubName: string };
const sum = (list: Row[], f: (t: Row) => number) => list.reduce((n, t) => n + f(t), 0);
const matches = (n: number) => `${n} ${n === 1 ? "match" : "matches"}`;

/** The figures an organizer checks first. Every number is counted from recorded results. */
export function Dashboard({ clubs }: { clubs: Club[] }) {
  const rows: Row[] = clubs.flatMap((c) => (c.tournaments ?? []).map((t) => ({ ...t, club: c.id, clubName: c.name })));
  const at = (s: ReturnType<typeof statusOf>) => rows.filter((t) => statusOf(t.played, t.total) === s);
  const live = at("live").sort((a, b) => (b.played / b.total) - (a.played / a.total));
  const upcoming = at("upcoming");
  const played = sum(rows, (t) => t.played);
  const total = sum(rows, (t) => t.total);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
      <section aria-label="Totals" className="card grid grid-cols-[minmax(0,1fr)] overflow-hidden lg:grid-cols-[auto_1fr]">
        <div className="flex items-center gap-5 border-b border-line p-6 lg:border-b-0 lg:border-r lg:pr-9">
          <Ring part={played} whole={total} />
          <div>
            <p className="score text-4xl">{played}</p>
            <p className="text-sm text-ink-2">of {matches(total)} played</p>
          </div>
        </div>
        <dl className="grid grid-cols-2 sm:grid-cols-4">
          <Figure icon={Trophy} label="Tournaments" value={rows.length} />
          <Figure icon={Pulse} label="In progress" value={live.length} tone="text-win" />
          <Figure icon={CalendarDots} label="Not started" value={upcoming.length} tone="text-upcoming" />
          <Figure icon={UsersThree} label="Entries" value={sum(rows, (t) => t.entrants)} />
        </dl>
      </section>

      {live.length > 0 && (
        <section aria-labelledby="live-now">
          <h2 id="live-now" className="headline text-3xl">In progress</h2>
          <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3">
            {live.slice(0, 6).map((t, i) => <li key={`${t.club}-${t.id}`}><LiveCard t={t} showClub={clubs.length > 1} nth={live.slice(0, i).filter((x) => x.sport === t.sport).length} /></li>)}
          </ul>
        </section>
      )}

      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <BySport rows={rows} />
        <section aria-labelledby="next-up">
          <h2 id="next-up" className="headline text-3xl">Waiting to start</h2>
          {upcoming.length === 0 ? <p className="mt-4 text-ink-2">Everything here has begun.</p> : (
            <ul className="mt-5 grid grid-cols-1 gap-2">
              {upcoming.slice(0, 6).map((t) => (
                <li key={`${t.club}-${t.id}`}>
                  <Link href={`/host/${t.club}/${t.id}`} className="card card-hover flex items-center gap-3 p-3">
                    <SportTile sport={t.sport ?? undefined} />
                    <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{t.name}</span><span className="block truncate text-sm text-ink-2">{t.entrants} entrants, {matches(t.total)} to play</span></span>
                    <ArrowRight size={18} weight="bold" aria-hidden className="shrink-0 text-ink-3" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function Figure({ icon: Icon, label, value, tone = "text-accent-text" }: { icon: Icon; label: string; value: number; tone?: string }) {
  return (
    <div className="flex flex-col gap-1 p-5 sm:p-6">
      <Icon size={26} weight="duotone" aria-hidden className={tone} />
      <dt className="order-last text-sm text-ink-2">{label}</dt>
      <dd className="score mt-2 text-3xl">{value}</dd>
    </div>
  );
}

/** How much is played, as a ring. The number beside it says the same. */
function Ring({ part, whole }: { part: number; whole: number }) {
  const share = whole ? part / whole : 0;
  return (
    <span className="relative grid size-24 shrink-0 place-items-center">
      <svg viewBox="0 0 100 100" aria-hidden className="absolute inset-0 -rotate-90">
        <circle cx="50" cy="50" r="43" fill="none" strokeWidth="11" className="stroke-surface-3" />
        {share > 0 && <circle cx="50" cy="50" r="43" fill="none" strokeWidth="11" strokeLinecap="round" pathLength={100} strokeDasharray={`${share * 100} 100`} className="stroke-accent" />}
      </svg>
      <span className="score text-xl">{Math.round(share * 100)}%</span>
    </span>
  );
}

function LiveCard({ t, showClub, nth }: { t: Row; showClub: boolean; nth: number }) {
  return (
    <Link href={`/host/${t.club}/${t.id}`} className="card card-hover block h-full overflow-hidden text-ink">
      <span className="relative block h-32"><Photo photo={photoForSport(t.sport ?? undefined, nth)} fade="none" sizes="(min-width:1536px) 22vw, (min-width:640px) 40vw, 100vw" /></span>
      <span className="relative block p-4">
        <span className="flex items-start gap-3">
          <SportTile sport={t.sport ?? undefined} className="-mt-9 shadow-md ring-4 ring-surface" size={52} />
          <span className="tabular ml-auto text-sm text-ink-2"><b className="text-ink">{t.played}</b> of {t.total} played</span>
        </span>
        <span className="mt-3 block truncate text-lg font-bold">{t.name}</span>
        <span className="block truncate text-sm text-ink-2">{[showClub ? t.clubName : t.game, FORMATS.find((f) => f.id === t.format)?.name].filter(Boolean).join(", ")}</span>
        <span aria-hidden className="mt-4 block h-1.5 overflow-hidden rounded-full bg-surface-3"><span className="block h-full rounded-full bg-accent" style={{ width: `${(t.played / t.total) * 100}%` }} /></span>
      </span>
    </Link>
  );
}

/** Played and still to play for each sport, longest first. Every bar carries its own numbers. */
function BySport({ rows }: { rows: Row[] }) {
  const sports = [...new Set(rows.map((t) => t.sport ?? "other"))].map((id) => {
    const list = rows.filter((t) => (t.sport ?? "other") === id);
    return { id, name: id === "other" ? "Other" : sportById(id).name, played: sum(list, (t) => t.played), total: sum(list, (t) => t.total) };
  }).sort((a, b) => b.total - a.total);
  const most = Math.max(1, ...sports.map((s) => s.total));
  const shown = sports.slice(0, 8);
  return (
    <section aria-labelledby="by-sport">
      <h2 id="by-sport" className="headline text-3xl">Matches by sport</h2>
      {sports.length === 0 ? <p className="mt-4 text-ink-2">Create a tournament and its matches are counted here.</p> : (
        <div className="card mt-5 p-5">
          <p aria-hidden className="mb-4 flex flex-wrap gap-5 text-sm text-ink-2">
            <span className="flex items-center gap-2"><span className="size-3 rounded bg-accent" /> Played</span>
            <span className="flex items-center gap-2"><span className="size-3 rounded border border-line-strong bg-surface-3" /> To play</span>
          </p>
          <ul className="grid gap-3.5">
            {shown.map((s) => (
              <li key={s.id} className="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-x-3">
                <SportTile sport={s.id} size={32} />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{s.name}</span>
                  <span aria-hidden className="mt-1 flex h-2.5 gap-0.5" style={{ width: `${(s.total / most) * 100}%` }}>
                    {s.played > 0 && <span className="rounded-full bg-accent" style={{ flexGrow: s.played }} />}
                    {s.total > s.played && <span className="rounded-full bg-surface-3 ring-1 ring-inset ring-line-strong/40" style={{ flexGrow: s.total - s.played }} />}
                  </span>
                </span>
                <span className="tabular text-right text-sm text-ink-2"><b className="text-ink">{s.played}</b> of {s.total}<span className="sr-only"> matches played</span></span>
              </li>
            ))}
          </ul>
          {sports.length > shown.length && <p className="mt-4 text-sm text-ink-3">And {sports.length - shown.length} more with fewer matches.</p>}
        </div>
      )}
    </section>
  );
}

