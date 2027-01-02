import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { roundName } from "@hostmymatch/competition-engine";
import { TeamBadge } from "@/components/team-badge";
import { paris, parisEvent, parisEvents } from "@/lib/paris-2024";
import { formatDate } from "@/lib/world-cup-2022";

type Props = PageProps<"/c/paris-2024-badminton/[event]/m/[match]">;

export const generateStaticParams = () => parisEvents.flatMap((e) => Object.keys(e.matches).map((match) => ({ event: e.slug, match })));

async function find(params: Props["params"]) {
  const { event, match: id } = await params;
  const e = parisEvent(event);
  const match = e?.state.rounds.flat().find((m) => m.id === id);
  const meta = e?.matches[id];
  if (!e || !match?.home || !match.away || !match.winner || !meta) return null;
  return { e, match, home: match.home, away: match.away, winner: match.winner, meta, round: roundName(match.round, e.state.rounds.length) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const m = await find(params);
  return { title: m ? `${m.home.name} v ${m.away.name}` : "Match" };
}

export default async function ParisMatchPage({ params }: Props) {
  const found = await find(params);
  if (!found) notFound();
  const { e, home, away, winner, meta, round } = found;
  const loser = winner.id === home.id ? away : home;
  const pair = winner.name.includes(" / ");
  const minePlaysHome = winner.id === home.id;
  const gamesWon = minePlaysHome ? [meta.home, meta.away] : [meta.away, meta.home];
  const base = `/c/${paris.slug}`;
  const cut = (g: number) => meta.retired !== undefined && g === meta.games.length - 1;

  return (
    <div className="mx-auto max-w-4xl px-4 pb-16 pt-8 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-3">
        <Link href="/explore" className="hover:text-ink">Explore</Link> <span aria-hidden>/</span>{" "}
        <Link href={base} className="hover:text-ink">Paris 2024</Link> <span aria-hidden>/</span>{" "}
        <Link href={`${base}/${e.slug}`} className="hover:text-ink">{e.name}</Link> <span aria-hidden>/</span> {round}
      </nav>
      <h1 className="headline mt-4 text-4xl sm:text-5xl">{round}</h1>
      <p className="mt-2 text-ink-2">{e.name}, {formatDate(meta.date)}, {paris.venue}</p>

      <div className="card mt-8 overflow-x-auto p-4 sm:p-6">
        <table className="w-full border-collapse">
          <caption className="sr-only">Points in each game</caption>
          <thead>
            <tr className="text-sm text-ink-2">
              <th scope="col" className="pb-3 text-left font-semibold">{pair ? "Pair" : "Player"}</th>
              {meta.games.map((_, g) => <th key={g} scope="col" className="w-14 pb-3 text-right font-semibold sm:w-24"><span className="sr-only sm:not-sr-only">Game </span>{g + 1}</th>)}
            </tr>
          </thead>
          <tbody>
            {[home, away].map((side, s) => (
              <tr key={side.id} className="border-t border-line">
                <th scope="row" className={`py-4 pr-3 text-left text-lg sm:text-xl ${side.id === winner.id ? "font-bold" : "font-medium text-ink-2"}`}>
                  <span className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
                    <TeamBadge team={side} /><span>{side.name}{side.id === winner.id && <span className="sr-only"> (winner)</span>}</span>
                  </span>
                </th>
                {meta.games.map((g, n) => (
                  <td key={n} className={`score py-4 text-right text-3xl sm:text-5xl ${!cut(n) && g[s]! > g[1 - s]! ? "font-extrabold text-accent-text" : "text-ink-2"}`}>{g[s]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-6 max-w-[60ch] text-lg">
        {meta.retired
          ? <><span className="font-bold">{winner.name}</span> went through because {loser.name} retired during game {meta.games.length}.</>
          : <><span className="font-bold">{winner.name}</span> won {gamesWon[0]}–{gamesWon[1]}{round === "Final" ? " and took gold" : ""}.</>}
      </p>
      <p className="mt-8"><Link href={`${base}/${e.slug}`} className="btn btn-quiet">Back to the bracket</Link></p>
      <p className="mt-8 text-sm text-ink-3">Source: <a href={e.source} className="underline underline-offset-4 hover:text-ink">Wikipedia</a>, checked on {formatDate(paris.verifiedOn)}.</p>
    </div>
  );
}
