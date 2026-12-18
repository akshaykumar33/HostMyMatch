import Link from "next/link";
import { roundName, type KnockoutMatch, type KnockoutState, type Participant } from "@hostmymatch/competition-engine";
import { TeamBadge } from "./team-badge";

// Each round shares the same column height and splits it equally between its matches, so a
// match's centre always sits exactly between the two matches that feed it. The connector lines
// are drawn from that geometry: a stub out of every match, a vertical joining each pair, and a
// stub into the next round.
const ROW = 84; // px per first-round match

type Props = {
  state: KnockoutState;
  /** Server use: each match links to its own page. */
  hrefFor?: (match: KnockoutMatch) => string | undefined;
  /** Client use: report or edit a result. */
  onSelect?: (match: KnockoutMatch) => void;
  selectedId?: string | null;
};

export function Bracket({ state, hrefFor, onSelect, selectedId }: Props) {
  const total = state.rounds.length;
  const height = (state.rounds[0]?.length ?? 1) * ROW;

  return (
    <div className="overflow-x-auto pb-2" role="region" aria-label="Bracket" tabIndex={0}>
      <div className="flex min-w-max">
        {state.rounds.map((round, r) => (
          <section key={r} aria-label={roundName(r + 1, total)} className="flex w-56 flex-col">
            <h3 className="mb-2 px-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-3">
              {roundName(r + 1, total)}
            </h3>
            <ol className="flex flex-col" style={{ height }}>
              {pairs(round).map((pair, p) => (
                <li key={p} className="relative flex flex-1 flex-col">
                  {pair.map((m) => (
                    <div key={m.id} className="relative flex flex-1 items-center px-4">
                      {r > 0 && <span aria-hidden className="absolute left-0 top-1/2 h-px w-4 bg-line-strong" />}
                      {r < total - 1 && <span aria-hidden className="absolute right-0 top-1/2 h-px w-4 bg-line-strong" />}
                      <MatchCell match={m} href={hrefFor?.(m)} onSelect={onSelect} selected={selectedId === m.id} />
                    </div>
                  ))}
                  {r < total - 1 && pair.length === 2 && (
                    <span aria-hidden className="absolute bottom-1/4 right-0 top-1/4 w-px bg-line-strong" />
                  )}
                </li>
              ))}
            </ol>
          </section>
        ))}
        <section aria-label="Champion" className="flex w-60 flex-col">
          <h3 className="mb-2 px-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-3">Champion</h3>
          <div className="relative flex items-center px-4" style={{ height }}>
            <span aria-hidden className="absolute left-0 top-1/2 h-px w-4 bg-line-strong" />
            <Champion team={state.champion} />
          </div>
        </section>
      </div>
    </div>
  );
}

function pairs<T>(items: T[]): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += 2) out.push(items.slice(i, i + 2));
  return out;
}

function Champion({ team }: { team: Participant | null }) {
  if (!team) {
    return (
      <div className="w-full rounded-lg border border-dashed border-line-strong px-4 py-5 text-center text-sm text-ink-3">
        Decided by the final
      </div>
    );
  }
  return (
    <div className="w-full rounded-lg bg-ink px-4 py-4 text-paper">
      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] opacity-70">Winner</p>
      <div className="mt-2 flex items-center gap-3">
        <TeamBadge team={team} size="md" />
        <span className="display min-w-0 text-xl font-extrabold uppercase leading-tight">{team.name}</span>
      </div>
    </div>
  );
}

function MatchCell({
  match,
  href,
  onSelect,
  selected,
}: {
  match: KnockoutMatch;
  href?: string | undefined;
  onSelect?: ((m: KnockoutMatch) => void) | undefined;
  selected: boolean;
}) {
  const body = (
    <>
      <Row match={match} side="home" />
      <div className="h-px bg-line" />
      <Row match={match} side="away" />
    </>
  );
  const base = "block w-full overflow-hidden rounded-md border bg-surface text-left transition-colors";
  const border = selected ? "border-ink" : match.status === "ready" && onSelect ? "border-brand" : "border-line";

  if (match.status === "bye") {
    return (
      <div className={`${base} border-dashed border-line opacity-80`} aria-label={`${match.home?.name ?? match.away?.name} has a bye`}>
        {body}
      </div>
    );
  }
  if (onSelect && (match.status === "ready" || match.status === "complete")) {
    return (
      <button type="button" onClick={() => onSelect(match)} className={`${base} ${border} hover:border-ink`} aria-label={describe(match)}>
        {body}
      </button>
    );
  }
  if (href) {
    return (
      <Link href={href} className={`${base} ${border} hover:border-ink`} aria-label={describe(match)}>
        {body}
      </Link>
    );
  }
  return <div className={`${base} ${border}`}>{body}</div>;
}

function Row({ match, side }: { match: KnockoutMatch; side: "home" | "away" }) {
  const team = match[side];
  const won = match.winner !== null && team !== null && match.winner.id === team.id && match.status === "complete";
  const lost = match.status === "complete" && !won;
  const score = match.result?.[side];
  const pens = match.result?.penalties?.[side];
  return (
    <div className={`flex h-9 items-center gap-2 px-2.5 ${lost ? "text-ink-3" : "text-ink"}`}>
      <TeamBadge team={team} />
      <span className={`min-w-0 flex-1 truncate text-sm ${won ? "font-semibold" : ""}`}>
        {team?.name ?? (match.status === "bye" ? "Bye" : "To be decided")}
      </span>
      {pens !== undefined && <span className="tabular text-[11px] text-ink-3">({pens})</span>}
      <span className={`tabular w-5 text-right text-sm ${won ? "font-bold" : ""}`}>{score ?? ""}</span>
    </div>
  );
}

function describe(m: KnockoutMatch): string {
  const h = m.home?.name ?? "to be decided";
  const a = m.away?.name ?? "to be decided";
  if (m.status !== "complete" || !m.result) return `${h} versus ${a}, not played yet`;
  const pens = m.result.penalties ? `, ${m.result.penalties.home}–${m.result.penalties.away} on penalties` : "";
  return `${h} ${m.result.home}, ${a} ${m.result.away}${pens}. Winner ${m.winner?.name}`;
}
