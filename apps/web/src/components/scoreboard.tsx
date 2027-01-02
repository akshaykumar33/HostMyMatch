import type { KnockoutMatch } from "@hostmymatch/competition-engine";
import { Trophy } from "@phosphor-icons/react/dist/ssr";
import { TeamBadge } from "./team-badge";

/** The scoreline on one calm card: each side's badge and name, the score in the middle, and the winner marked in words. */
export function Scoreboard({ match, size = "lg" }: { match: KnockoutMatch; size?: "md" | "lg" }) {
  if (!match.result || !match.home || !match.away) return null;
  const { home, away, result, winner } = match;
  const big = size === "lg";
  const side = (team: typeof home) => {
    const won = winner?.id === team.id;
    return (
      <div className="flex min-w-0 flex-col items-center gap-3 text-center">
        <TeamBadge team={team} size={big ? "lg" : "md"} />
        <p className={`display w-full break-words leading-tight ${big ? "text-2xl sm:text-5xl" : "text-xl sm:text-4xl"} ${won ? "" : "text-ink-2"}`}>{team.name}</p>
        <p className={`flex min-h-6 items-center gap-1.5 text-sm font-semibold text-accent-text ${won ? "" : "invisible"}`} aria-hidden={!won}>
          <Trophy size={18} weight="fill" aria-hidden /> Winner
        </p>
      </div>
    );
  };
  return (
    <div className={`card anim-rise grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 px-4 text-ink sm:gap-10 sm:px-10 ${big ? "py-8 sm:py-12" : "py-6 sm:py-8"}`}>
      {side(home)}
      <div className="text-center">
        <p className={`score whitespace-nowrap ${big ? "text-6xl sm:text-9xl" : "text-5xl sm:text-7xl"}`}>
          {result.home}<span className="px-1.5 text-ink-3 sm:px-3">:</span>{result.away}
        </p>
        {result.penalties && (
          <p className="tabular mt-2 text-sm font-semibold text-ink-2">{result.penalties.home}–{result.penalties.away} on penalties</p>
        )}
      </div>
      {side(away)}
    </div>
  );
}
