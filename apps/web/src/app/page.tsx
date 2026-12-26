import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarClock, ClipboardCheck, Eye, Flag, Users } from "lucide-react";
import { SPORTS } from "@hostmymatch/competition-engine";
import { Speedline } from "@/components/brand";
import { Photo } from "@/components/photo";
import { Scoreboard } from "@/components/scoreboard";
import { sportIcon } from "@/lib/sport-icons";
import type { PhotoKey } from "@/lib/photos";
import { formatDate, matchMeta, worldCup, worldCupState } from "@/lib/world-cup-2022";

const featuredSports: { id: string; name: string; photo: PhotoKey; line: string }[] = [
  { id: "football", name: "Football", photo: "stadium", line: "Groups, knockouts, shoot-outs" },
  { id: "cricket", name: "Cricket", photo: "cricket", line: "Points tables and super overs" },
  { id: "tennis", name: "Tennis", photo: "tennis", line: "Draws, sets, best of three" },
  { id: "esports", name: "Esports", photo: "esports", line: "Double elimination and Swiss" },
];

const modes: { title: string; text: string; href: string; photo: PhotoKey; status: string; live: boolean }[] = [
  { title: "Tournaments", text: "Every format, brackets and tables that update the moment a score is in.", href: "/tournaments/new", photo: "arena", status: "Live now", live: true },
  { title: "Casual matches", text: "Post Sunday football at 6, fill the spots, split the cost.", href: "/host", photo: "action", status: "Coming in R5", live: false },
  { title: "Venues", text: "Turfs and courts list their slots. Book one, host your game there.", href: "/venues", photo: "cricket", status: "Coming in R6", live: false },
];

const roles = [
  { name: "Organizers", text: "Run the event", icon: Flag },
  { name: "Players and captains", text: "Join and play", icon: Users },
  { name: "Scorers", text: "Big-button scores", icon: ClipboardCheck },
  { name: "Venue managers", text: "Fill your slots", icon: CalendarClock },
  { name: "Fans", text: "Follow it live", icon: Eye },
];

function Ticker() {
  const results = worldCupState.rounds.flat().filter((m) => m.home && m.away && m.result);
  const items = results.map((m) => {
    const r = m.result!;
    const pens = r.penalties ? ` (${r.penalties.home}–${r.penalties.away} pens)` : "";
    return `${m.home!.code} ${r.home}–${r.away} ${m.away!.code}${pens}`;
  });
  return (
    <section aria-label="World Cup 2022 knockout results" className="relative overflow-hidden border-y border-night bg-volt text-night">
      <div className="flex items-stretch">
        <p className="headline relative z-10 flex shrink-0 items-center bg-night px-5 text-lg text-volt" style={{ clipPath: "polygon(0 0,100% 0,calc(100% - 14px) 100%,0 100%)" }}>
          Real results
        </p>
        <div className="min-w-0 flex-1 overflow-hidden">
          <ul className="ticker flex w-max gap-10 py-3 pl-6 text-[15px] font-bold tabular-nums">
            {[...items, ...items].map((t, i) => <li key={i} aria-hidden={i >= items.length} className="whitespace-nowrap">{t}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const final = worldCupState.rounds.at(-1)?.[0];
  const finalMeta = matchMeta("R4M1");

  return (
    <>
      {/* ---------- hero: full-bleed stadium ---------- */}
      <section className="relative isolate flex min-h-[86svh] items-end overflow-hidden">
        <Photo photo="stadium" priority fade="left" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-night via-transparent to-transparent" />
        <div aria-hidden className="absolute -right-32 bottom-0 top-0 hidden w-[38%] bg-volt/90 mix-blend-multiply lg:block" style={{ transform: "skewX(-12deg)" }} />
        <div className="relative mx-auto grid w-full max-w-7xl gap-10 px-4 pb-14 pt-28 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:items-end lg:pb-20">
          <div>
            <Speedline className="h-3 w-28" animate />
            <h1 className="headline anim-rise mt-6 text-[clamp(3.6rem,10vw,9rem)] text-white">
              Host the match.
              <span className="block text-volt">We run the rest.</span>
            </h1>
            <p className="anim-rise mt-6 max-w-[44ch] text-lg text-chalk/85" style={{ animationDelay: "120ms" }}>
              Tournaments, casual games and venue bookings for sixteen sports and every esport. From a college fest to a Friday night cup.
            </p>
            <div className="anim-rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: "200ms" }}>
              <Link href="/tournaments/new" className="chip inline-flex h-14 items-center gap-2 bg-volt px-8 text-lg font-extrabold text-night hover:brightness-95">
                Host a tournament <ArrowRight size={20} aria-hidden />
              </Link>
              <Link href="/tournaments" className="chip inline-flex h-14 items-center bg-white/10 px-7 font-bold text-white backdrop-blur hover:bg-white/20">
                Find a match to play
              </Link>
            </div>
          </div>

          {final && finalMeta && (
            <div className="anim-wipe" style={{ animationDelay: "260ms" }}>
              <p className="headline mb-2 text-xl text-white">World Cup 2022 final</p>
              <Link href={`/c/${worldCup.slug}/m/R4M1`} aria-label="Argentina 3, France 3, Argentina won 4–2 on penalties. Open the final"
                className="block overflow-hidden rounded-lg shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/10">
                <Scoreboard match={final} size="md" />
              </Link>
              <p className="mt-2 text-sm text-chalk/70">{formatDate(finalMeta.date)}, {finalMeta.venue}</p>
            </div>
          )}
        </div>
      </section>

      <Ticker />

      {/* ---------- pick your sport ---------- */}
      <section aria-labelledby="sports-title" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="sports-title" className="headline text-5xl sm:text-7xl">Pick your sport</h2>
          <p className="max-w-[40ch] text-mist">Each sport brings its own rules: super overs, sets, draws, shoot-outs.</p>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {featuredSports.map((s) => (
            <Link key={s.id} href={`/tournaments/new?sport=${s.id}`} className="group relative isolate flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-lg p-4 ring-1 ring-line sm:p-5">
              <Photo photo={s.photo} fade="bottom" sizes="(min-width:1024px) 25vw, 50vw" className="transition-transform duration-500 group-hover:scale-105" />
              <span className="relative headline text-4xl text-white sm:text-5xl">{s.name}</span>
              <span className="relative mt-1 text-sm text-chalk/80">{s.line}</span>
              <span aria-hidden className="relative mt-3 h-1 w-10 bg-volt transition-all group-hover:w-20" style={{ transform: "skewX(-12deg)" }} />
            </Link>
          ))}
        </div>
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="More sports">
          {SPORTS.filter((s) => !featuredSports.some((f) => f.id === s.id)).map((s) => {
            const Icon = sportIcon(s.id);
            return (
              <li key={s.id}>
                <Link href={`/tournaments/new?sport=${s.id}`} className="chip inline-flex h-10 items-center gap-2 bg-concrete px-4 text-sm font-semibold text-chalk hover:bg-volt hover:text-night">
                  <Icon size={16} aria-hidden /> {s.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ---------- what you can host: broadcast strips ---------- */}
      <section aria-labelledby="host-title" className="bg-steel py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 id="host-title" className="headline text-5xl sm:text-7xl">What you can host</h2>
          <div className="mt-8 grid gap-3">
            {modes.map((m) => (
              <Link key={m.title} href={m.href} className="group relative isolate grid min-h-44 items-center overflow-hidden rounded-lg ring-1 ring-line sm:grid-cols-[1fr_auto]">
                <Photo photo={m.photo} fade="left" sizes="100vw" className={m.live ? "" : "opacity-70"} />
                <div className="relative p-6 sm:p-8">
                  <span className={`chip inline-block px-3 py-1 text-xs font-extrabold ${m.live ? "bg-volt text-night" : "bg-night/70 text-mist"}`}>{m.status}</span>
                  <h3 className="headline mt-3 text-4xl text-white sm:text-6xl">{m.title}</h3>
                  <p className="mt-2 max-w-[48ch] text-chalk/80">{m.text}</p>
                </div>
                <span className="relative hidden pr-8 sm:block">
                  <span className="grid size-14 place-items-center rounded-full bg-white/10 text-white backdrop-blur transition-colors group-hover:bg-volt group-hover:text-night">
                    <ArrowUpRight size={26} aria-hidden />
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- roles ---------- */}
      <section aria-labelledby="roles-title" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h2 id="roles-title" className="headline text-5xl sm:text-7xl">Everyone on match day</h2>
        <ul className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-lg bg-line ring-1 ring-line sm:grid-cols-3 lg:grid-cols-5">
          {roles.map(({ name, text, icon: Icon }) => (
            <li key={name} className="bg-night p-5">
              <Icon size={26} className="text-volt" aria-hidden />
              <p className="mt-4 text-lg font-bold">{name}</p>
              <p className="text-sm text-mist">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- real results ---------- */}
      <section aria-labelledby="real-title" className="relative isolate overflow-hidden">
        <Photo photo="stadium" fade="full" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <h2 id="real-title" className="headline text-5xl text-white sm:text-7xl">Real results, replayed</h2>
          <div className="mt-8 grid gap-3 md:grid-cols-2">
            {[
              { href: `/c/${worldCup.slug}`, title: "World Cup 2022 knockout bracket", text: "16 teams, two shoot-outs in the quarter-finals, one unforgettable final." },
              { href: `/c/${worldCup.slug}/group-c`, title: "World Cup 2022 Group C", text: "Saudi Arabia beat Argentina; Poland edged Mexico on goal difference." },
            ].map((c) => (
              <Link key={c.href} href={c.href} className="group flex items-center justify-between gap-4 rounded-lg bg-night/70 p-6 ring-1 ring-white/10 backdrop-blur hover:ring-volt">
                <span>
                  <span className="block text-lg font-bold text-white group-hover:text-volt">{c.title}</span>
                  <span className="mt-1 block text-sm text-chalk/75">{c.text}</span>
                </span>
                <ArrowRight className="shrink-0 text-chalk/60 group-hover:text-volt" aria-hidden />
              </Link>
            ))}
          </div>
          <p className="mt-4 text-sm text-chalk/70">
            Scores from <a href={worldCup.source} className="underline underline-offset-4 hover:text-white">Wikipedia</a>, checked {worldCup.verifiedOn}. Photos from <a href="https://unsplash.com" className="underline underline-offset-4 hover:text-white">Unsplash</a>.
          </p>
        </div>
      </section>
    </>
  );
}
