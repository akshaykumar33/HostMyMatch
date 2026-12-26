import Link from "next/link";
import {
  ArrowRight, CalendarClock, ClipboardCheck, Eye, Flag, GitBranch, Grid3x3, Layers, MapPin, Repeat, Shuffle, Trophy, Users,
  type LucideIcon,
} from "lucide-react";
import { Speedline } from "@/components/brand";
import { Scoreboard } from "@/components/scoreboard";
import { TeamRibbon } from "@/components/team-ribbon";
import { formatDate, matchMeta, worldCup, worldCupState } from "@/lib/world-cup-2022";

const hostables: { title: string; text: string; href: string; icon: LucideIcon; status: "Live now" | "Coming in R5" | "Coming in R6" }[] = [
  { title: "Tournaments", text: "Knockouts, leagues, groups, Swiss. Brackets and tables that update the moment a score is in.", href: "/tournaments/new", icon: Trophy, status: "Live now" },
  { title: "Casual matches", text: "Sunday football at 6. Post it, fill the spots, find an opponent team, split the cost.", href: "/host", icon: Users, status: "Coming in R5" },
  { title: "Venues", text: "Turfs and courts list their slots. Book one and host your match or event there.", href: "/venues", icon: MapPin, status: "Coming in R6" },
];

const formats: { name: string; icon: LucideIcon }[] = [
  { name: "Single elimination", icon: GitBranch },
  { name: "Double elimination", icon: Repeat },
  { name: "Round robin league", icon: Grid3x3 },
  { name: "Groups then knockout", icon: Layers },
  { name: "Swiss", icon: Shuffle },
];

const roles: { name: string; text: string; icon: LucideIcon }[] = [
  { name: "Organizers", text: "Create events, invite staff, run match day from one place.", icon: Flag },
  { name: "Players and captains", text: "Join, see your next match, confirm scores.", icon: Users },
  { name: "Scorers", text: "Big-button score entry on any phone.", icon: ClipboardCheck },
  { name: "Venue managers", text: "Publish slots and fill them.", icon: CalendarClock },
  { name: "Fans", text: "Live brackets and tables, no sign-in needed.", icon: Eye },
];

const statusStyle = {
  "Live now": "bg-volt text-night",
  "Coming in R5": "bg-terrace text-mist",
  "Coming in R6": "bg-terrace text-mist",
} as const;

export default function Home() {
  const final = worldCupState.rounds.at(-1)?.[0];
  const finalMeta = matchMeta("R4M1");
  const field = worldCupState.rounds[0]?.flatMap((m) => [m.home, m.away]).filter((t) => t !== null) ?? [];

  return (
    <>
      {/* ---------- hero ---------- */}
      <section className="relative overflow-hidden border-b border-line">
        <div aria-hidden className="absolute -right-24 top-0 hidden h-full w-[46%] bg-blue lg:block" style={{ transform: "skewX(-12deg)" }} />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 pb-14 pt-12 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:pb-20 lg:pt-20">
          <div>
            <Speedline className="h-3 w-24" animate />
            <h1 className="display anim-rise mt-6 text-[clamp(3.25rem,6.4vw,5.75rem)]">
              Host the match.
              <span className="block text-volt">We run the rest.</span>
            </h1>
            <p className="anim-rise mt-6 max-w-[46ch] text-lg text-mist" style={{ animationDelay: "120ms" }}>
              Tournaments, casual games and venue bookings for every sport and esport. From a college fest to a Friday night cup.
            </p>
            <div className="anim-rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: "200ms" }}>
              <Link href="/tournaments/new" className="chip inline-flex h-12 items-center gap-2 bg-volt px-7 font-bold text-night hover:brightness-95">
                Host a tournament <ArrowRight size={18} aria-hidden />
              </Link>
              <Link href="/tournaments" className="inline-flex h-12 items-center rounded-md border border-line-strong px-6 font-semibold text-chalk hover:border-volt">
                Find a match to play
              </Link>
            </div>
          </div>

          {final && finalMeta && (
            <div className="anim-wipe relative" style={{ animationDelay: "250ms" }}>
              <div className="card overflow-hidden shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)]">
                <div className="flex items-center justify-between px-5 py-3">
                  <span className="kicker">World Cup 2022 · Final</span>
                  <span className="rounded bg-terrace px-2 py-0.5 text-xs font-semibold text-mist">Final</span>
                </div>
                <Link href={`/c/${worldCup.slug}/m/R4M1`} aria-label="Argentina 3, France 3, 4–2 on penalties. Open the final">
                  <Scoreboard match={final} size="md" />
                </Link>
                <p className="px-5 py-3 text-sm text-fog">{formatDate(finalMeta.date)}, {finalMeta.venue}. Real result, replayed by our engine.</p>
              </div>
            </div>
          )}
        </div>
        <TeamRibbon teams={field} className="h-2" />
      </section>

      {/* ---------- what you can host ---------- */}
      <section aria-labelledby="host-title" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 id="host-title" className="display text-4xl sm:text-5xl">What you can host</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {hostables.map(({ title, text, href, icon: Icon, status }) => (
            <Link key={title} href={href} className="card card-hover group flex flex-col gap-4 p-6">
              <div className="flex items-start justify-between">
                <span className="grid size-12 place-items-center rounded-lg bg-concrete text-volt"><Icon size={24} aria-hidden /></span>
                <span className={`chip px-3 py-1 text-xs font-bold ${statusStyle[status]}`}>{status}</span>
              </div>
              <h3 className="display text-3xl">{title}</h3>
              <p className="text-mist">{text}</p>
              <span className="mt-auto flex items-center gap-1.5 text-sm font-semibold text-chalk group-hover:text-volt">
                {status === "Live now" ? "Start now" : "See what is planned"} <ArrowRight size={16} aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- every format ---------- */}
      <section aria-labelledby="formats-title" className="border-y border-line bg-steel">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1.6fr] lg:items-center">
          <div>
            <h2 id="formats-title" className="display text-4xl sm:text-5xl">Every format, one engine</h2>
            <p className="mt-4 max-w-[44ch] text-mist">
              Seeding, byes, losers brackets, tie-breakers and Swiss pairings are computed by a tested engine, so the bracket is never wrong.
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {formats.map(({ name, icon: Icon }) => (
              <li key={name}>
                <Link href="/tournaments/new" className="flex items-center gap-3 rounded-lg border border-line bg-concrete px-4 py-4 font-semibold hover:border-volt">
                  <Icon size={20} className="text-volt" aria-hidden /> {name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- roles ---------- */}
      <section aria-labelledby="roles-title" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 id="roles-title" className="display text-4xl sm:text-5xl">Built for everyone on match day</h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {roles.map(({ name, text, icon: Icon }) => (
            <li key={name} className="card p-5">
              <Icon size={22} className="text-volt" aria-hidden />
              <h3 className="mt-3 text-lg font-semibold">{name}</h3>
              <p className="mt-1 text-sm text-mist">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- real results ---------- */}
      <section aria-labelledby="real-title" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <h2 id="real-title" className="display text-4xl sm:text-5xl">Real results, replayed</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {[
            { href: `/c/${worldCup.slug}`, title: "World Cup 2022 knockout bracket", text: "16 teams, two shoot-outs in the quarter-finals, one unforgettable final." },
            { href: `/c/${worldCup.slug}/group-c`, title: "World Cup 2022 Group C", text: "Saudi Arabia beat Argentina; Poland edged Mexico on goal difference." },
          ].map((c) => (
            <Link key={c.href} href={c.href} className="card card-hover group flex items-center justify-between gap-4 p-6">
              <span>
                <span className="block text-lg font-semibold group-hover:text-volt">{c.title}</span>
                <span className="mt-1 block text-sm text-mist">{c.text}</span>
              </span>
              <ArrowRight className="shrink-0 text-fog group-hover:text-volt" aria-hidden />
            </Link>
          ))}
        </div>
        <p className="mt-4 text-sm text-fog">
          Scores from <a href={worldCup.source} className="underline underline-offset-4 hover:text-chalk">Wikipedia</a>, checked {worldCup.verifiedOn}.
        </p>
      </section>
    </>
  );
}
