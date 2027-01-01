import type { KnockoutMatch } from "@hostmymatch/competition-engine";
import { readableOn } from "./team-badge";

/**
 * The broadcast scoreline: each side is a slab in its own team colour, the score sits on the
 * cobalt centre, and the winner's name carries the signal-yellow underline.
 */
export function Scoreboard({ match, size = "lg" }: { match: KnockoutMatch; size?: "md" | "lg" }) {
  if (!match.result || !match.home || !match.away) return null;
  const { home, away, result, winner } = match;
  const big = size === "lg";
  const side = (team: typeof home, align: "left" | "right", delay: number) => (
    <div
      className={`anim-wipe flex min-w-0 items-center ${align === "right" ? "justify-end text-right" : ""} px-3 sm:px-6`}
      style={{ background: team.color, color: readableOn(team.color ?? "#5f6480"), animationDelay: `${delay}ms` }}
    >
      <span className={`display min-w-0 truncate py-3 leading-[1.3] font-black ${big ? "text-3xl sm:text-6xl" : "text-2xl sm:text-4xl"}`}>
        <span className={winner?.id === team.id ? "border-b-[6px] border-accent-text pb-1" : "opacity-80"}>
          <span className="sm:hidden">{team.code ?? team.name}</span>
          <span className="hidden sm:inline">{team.name}</span>
        </span>
      </span>
    </div>
  );

  return (
    <div className={`grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] ${big ? "min-h-28 sm:min-h-40" : "min-h-20 sm:min-h-24"}`}>
      {side(home, "right", 0)}
      <div className="anim-wipe flex flex-col items-center justify-center bg-field px-4 text-field-ink sm:px-8" style={{ animationDelay: "120ms" }}>
        <p className={`display tabular whitespace-nowrap font-black ${big ? "text-6xl sm:text-8xl" : "text-5xl sm:text-6xl"}`}>
          {result.home}
          <span className="px-1 opacity-50 sm:px-2">-</span>
          {result.away}
        </p>
        {result.penalties && (
          <p className="tabular mt-1 whitespace-nowrap text-sm font-semibold text-field-mark">
            {result.penalties.home}–{result.penalties.away} on penalties
          </p>
        )}
      </div>
      {side(away, "left", 60)}
    </div>
  );
}
