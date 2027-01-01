import type { Metadata } from "next";
import Link from "next/link";
import { TeamBadge, readableOn } from "@/components/team-badge";
import { TeamRibbon } from "@/components/team-ribbon";
import { QUALIFY, groupC, groupCTable, groupTeam } from "@/lib/world-cup-2022-group-c";
import { formatDate } from "@/lib/world-cup-2022";

export const metadata: Metadata = { title: "World Cup 2022 Group C" };

const signed = (n: number) => (n > 0 ? `+${n}` : String(n));

export default function GroupCPage() {
  return (
    <div>
      <section className="relative overflow-hidden bg-field text-field-ink">
        <div className="relative z-10 mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pb-24 sm:pt-14">
          <nav aria-label="Breadcrumb" className="text-sm text-field-ink">
            <Link href="/" className="hover:underline">Home</Link> <span aria-hidden>/</span>{" "}
            <Link href="/c/world-cup-2022" className="hover:underline">World Cup 2022</Link> <span aria-hidden>/</span> Group C
          </nav>
          <h1 className="anim-rise display mt-4 text-[clamp(3rem,9vw,7.5rem)] font-black">Group C</h1>
          <p className="anim-rise mt-3 max-w-[52ch] text-lg text-field-ink" style={{ animationDelay: "120ms" }}>
            The group where Saudi Arabia beat Argentina, and Poland edged Mexico on goal difference to reach the knockouts.
          </p>
        </div>
        <TeamRibbon teams={groupC.participants} className="absolute inset-x-0 bottom-0 h-8 sm:h-12" />
      </section>

      <section aria-labelledby="table-heading" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <h2 id="table-heading" className="display text-4xl font-black">Table</h2>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full border-collapse text-left sm:min-w-[560px]">
            <caption className="sr-only">Group C final standings, top {QUALIFY} qualify</caption>
            <thead>
              <tr className="text-sm text-ink-3">
                <th scope="col" className="w-12 py-2 pl-3 font-medium">Pos</th>
                <th scope="col" className="py-2 font-medium">Team</th>
                {["Played", "Won", "Drawn", "Lost", "For", "Against", "Difference"].map((h) => (
                  <th key={h} scope="col" className="hidden py-2 text-right font-medium sm:table-cell">
                    <abbr title={h} className="no-underline">{h === "Difference" ? "GD" : h.slice(0, 1)}</abbr>
                  </th>
                ))}
                <th scope="col" className="py-2 pr-4 text-right font-medium">Points</th>
              </tr>
            </thead>
            <tbody>
              {groupCTable.map((row, i) => {
                const through = row.position <= QUALIFY;
                const color = row.participant.color ?? "#5f6480";
                return (
                  <tr key={row.participant.id} className={`anim-rise border-t border-line ${through ? "bg-surface" : ""}`} style={{ animationDelay: `${i * 90}ms` }}>
                    <td className="relative py-4 pl-3">
                      <span aria-hidden className="absolute inset-y-0 left-0 w-1.5" style={{ background: color }} />
                      <span className="display tabular text-3xl font-black">{row.position}</span>
                    </td>
                    <th scope="row" className="py-4 font-normal">
                      <span className="flex items-center gap-3">
                        <TeamBadge team={row.participant} />
                        <span className="text-lg font-semibold">{row.participant.name}</span>
                        {through && <span className="chip bg-accent px-2.5 py-0.5 text-xs font-bold text-accent-ink">Through</span>}
                      </span>
                    </th>
                    {[row.played, row.won, row.drawn, row.lost, row.scoreFor, row.scoreAgainst].map((v, k) => (
                      <td key={k} className="tabular hidden py-4 text-right text-ink-2 sm:table-cell">{v}</td>
                    ))}
                    <td className="tabular hidden py-4 text-right font-semibold sm:table-cell">{signed(row.scoreDifference)}</td>
                    <td className="py-4 pr-4 text-right">
                      <span
                        className="display tabular chip inline-grid h-10 w-14 place-items-center text-2xl font-black"
                        style={through ? { background: color, color: readableOn(color) } : undefined}
                      >
                        {row.points}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm text-ink-3">
          Order: points, then goal difference, then goals scored, then head-to-head. Poland and Mexico both had 4 points;
          Poland went through on goal difference (0 against −1).
        </p>
      </section>

      <section aria-labelledby="results-heading" className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
        <h2 id="results-heading" className="display text-4xl font-black">Results</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {groupC.results.map((r) => {
            const home = groupTeam(r.home) ?? null;
            const away = groupTeam(r.away) ?? null;
            return (
              <li key={`${r.home}-${r.away}`} className="slab flex items-center gap-3 bg-surface px-4 py-3">
                <TeamBadge team={home} />
                <span className="min-w-0 flex-1 truncate font-medium">{home?.name}</span>
                <span className="display tabular text-2xl font-black">{r.homeScore}–{r.awayScore}</span>
                <span className="min-w-0 flex-1 truncate text-right font-medium">{away?.name}</span>
                <TeamBadge team={away} />
                <span className="sr-only">, {formatDate(r.date)}</span>
              </li>
            );
          })}
        </ul>
        <p className="mt-6 text-sm text-ink-3">
          Results from <a href={groupC.source} className="underline underline-offset-4 hover:text-ink">Wikipedia, 2022 FIFA World Cup Group C</a>,
          checked on {groupC.verifiedOn}. The HostMyMatch engine computes the table from these results.
        </p>
      </section>
    </div>
  );
}
