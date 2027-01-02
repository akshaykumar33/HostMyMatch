import { Fragment, type CSSProperties } from "react";
import Link from "next/link";
import { roundName, type KnockoutMatch, type KnockoutState, type Participant } from "@hostmymatch/competition-engine";
import { RoundScroller } from "./round-scroller";
import { TeamBadge, readableOn } from "./team-badge";

// Each round shares the same column height and splits it equally between its matches, so a
// match's centre always sits exactly between the two matches that feed it. Connectors are drawn
// from that geometry: a stub out of every match, a vertical joining each pair, a stub into the
// next round. They draw themselves in round by round, once, on load.
const ROW = 88; // px per first-round match
const STEP = 320; // ms between rounds drawing in

type Props = {
  state: KnockoutState;
  /** Server use: each match links to its own page. */
  hrefFor?: (match: KnockoutMatch) => string | undefined;
  /** Client use: report or edit a result. */
  onSelect?: (match: KnockoutMatch) => void;
  selectedId?: string | null;
  /** Skip the draw-in, e.g. when the bracket re-renders after every reported result. */
  still?: boolean;
  /** Show the champion column (off for a losers bracket or a winners bracket feeding a grand final). */
  showChampion?: boolean;
  /** Draw halving connectors (off for losers brackets, whose rounds do not always halve). */
  connectors?: boolean;
  roundLabel?: (round: number, total: number) => string;
};

export function Bracket({ state, hrefFor, onSelect, selectedId, still = false, showChampion = true, connectors = true, roundLabel = roundName }: Props) {
  const total = state.rounds.length;
  const height = (state.rounds[0]?.length ?? 1) * ROW;
  const delay = (r: number, extra = 0) => (still ? undefined : { animationDelay: `${r * STEP + extra}ms` });
  const anim = (cls: string) => (still ? "" : cls);

  const labels = state.rounds.map((_, r) => roundLabel(r + 1, total));

  return (
    <RoundScroller labels={showChampion ? [...labels, "Champion"] : labels}>
      <div className="flex min-w-max">
        {state.rounds.map((round, r) => (
          <section key={r} data-round aria-label={labels[r]} className="flex w-[calc(100vw-4rem)] snap-start flex-col md:w-[252px]">
            <h3 className="display mb-3 px-1 text-xl md:px-4 font-extrabold text-ink-2">{labels[r]}</h3>
            <ol className="flex flex-col md:h-(--h)" style={{ "--h": `${height}px` } as CSSProperties}>
              {pairs(round).map((pair, p) => (
                <li key={p} className="relative flex flex-col md:flex-1">
                  {pair.map((m) => (
                    <div key={m.id} className="relative flex items-center px-1 py-1.5 md:flex-1 md:px-4 md:py-0">
                      {connectors && r > 0 && (
                        <span aria-hidden className={`hidden md:block absolute left-0 top-1/2 h-0.5 w-4 bg-line-strong ${anim("draw-x")}`} style={delay(r, -80)} />
                      )}
                      {connectors && r < total - 1 && (
                        <span aria-hidden className={`hidden md:block absolute right-0 top-1/2 h-0.5 w-4 bg-line-strong ${anim("draw-x")}`} style={delay(r, 180)} />
                      )}
                      <div className={`w-full ${anim("anim-rise")}`} style={delay(r)}>
                        <MatchCell match={m} href={hrefFor?.(m)} onSelect={onSelect} selected={selectedId === m.id} />
                      </div>
                    </div>
                  ))}
                  {connectors && r < total - 1 && pair.length === 2 && (
                    <span aria-hidden className={`hidden md:block absolute bottom-1/4 right-0 top-1/4 w-0.5 bg-line-strong ${anim("draw-y")}`} style={delay(r, 260)} />
                  )}
                </li>
              ))}
            </ol>
          </section>
        ))}
        {showChampion && (
        <section data-round aria-label="Champion" className="flex w-[calc(100vw-2rem)] snap-start flex-col md:w-[220px]">
          <h3 className="display mb-3 px-1 text-xl md:px-4 font-extrabold text-ink-2">Champion</h3>
          <div className="relative flex items-center px-1 md:h-(--h) md:px-4" style={{ "--h": `${height}px` } as CSSProperties}>
            <span aria-hidden className={`hidden md:block absolute left-0 top-1/2 h-0.5 w-4 bg-line-strong ${anim("draw-x")}`} style={delay(total, -80)} />
            <div className={`w-full ${anim("anim-wipe")}`} style={delay(total)}>
              <Champion team={state.champion} />
            </div>
          </div>
        </section>
        )}
      </div>
    </RoundScroller>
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
      <div className="slab bg-surface-2 px-5 py-6 text-center text-sm font-medium text-ink-3">
        Decided by the final
      </div>
    );
  }
  const words = team.name.split(" ");
  return (
    <div data-champion className="slab bg-accent px-5 py-5 text-accent-ink">
      <p className="text-sm font-semibold">Champion</p>
      <div className="mt-2 flex flex-col items-start gap-2">
        <TeamBadge team={team} size="md" />
        <span className={`display max-w-full font-black wrap-anywhere ${words.some((x) => x.length > 7) ? "text-3xl" : "text-4xl"}`}>
          {/* Short hyphenated names such as Se-young stay in one piece. */}
          {words.map((word, i) => <Fragment key={i}>{i > 0 && " "}<span className={word.length < 10 ? "whitespace-nowrap" : ""}>{word}</span></Fragment>)}
        </span>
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
      <Row match={match} side="away" />
    </>
  );
  const ready = match.status === "ready" && onSelect;
  const ring = selected
    ? "outline outline-[3px] outline-accent-text"
    : ready
      ? "outline outline-2 outline-accent-text"
      : "";
  const base = `slab block w-full overflow-hidden bg-surface text-left shadow-[0_1px_0_var(--line-strong)] transition-transform hover:-translate-y-0.5 ${ring}`;

  if (match.status === "bye") {
    return (
      <div className={`${base} opacity-70`} aria-label={`${match.home?.name ?? match.away?.name} has a bye`}>
        {body}
      </div>
    );
  }
  if (onSelect && (match.status === "ready" || match.status === "complete")) {
    return (
      <button type="button" onClick={() => onSelect(match)} className={base} aria-label={describe(match)}>
        {body}
      </button>
    );
  }
  if (href) {
    return (
      <Link href={href} className={base} aria-label={describe(match)}>
        {body}
      </Link>
    );
  }
  return <div className={base}>{body}</div>;
}

function Row({ match, side }: { match: KnockoutMatch; side: "home" | "away" }) {
  const team = match[side];
  const complete = match.status === "complete";
  const won = complete && team !== null && match.winner?.id === team.id;
  const score = match.result?.[side];
  const pens = match.result?.penalties?.[side];
  const color = team?.color ?? "var(--line-strong)";
  const pair = team?.name.split(" / ");
  const retired = match.result?.retired === side;
  const long = (team?.name.length ?? 0) > (retired ? 10 : 13);
  return (
    <div className={`flex h-12 items-center md:h-9 gap-2.5 pr-0 ${complete && !won ? "text-ink-3" : "text-ink"}`}>
      <span aria-hidden className="h-full w-1.5 shrink-0" style={{ background: color }} />
      <TeamBadge team={team} />
      <span key={team?.id ?? "open"} className={`anim-advance min-w-0 flex-1 ${pair?.length === 2 ? "text-[13px] leading-[1.15]" : long ? "line-clamp-2 break-words text-[13px] leading-[1.15]" : "truncate text-[15px]"} ${won ? "font-bold" : ""}`}>
        {pair?.length === 2 ? <><span className="block truncate">{pair[0]}</span> <span className="block truncate">{pair[1]}</span></> : team?.name ?? (match.status === "bye" ? "Bye" : "To be decided")}
      </span>
      {retired && <span className="text-xs text-ink-3">{match.result?.walkover ? "no show" : "retired"}</span>}
      {pens !== undefined && <span className="tabular text-xs text-ink-3">({pens})</span>}
      <span
        className={`display tabular grid h-full w-12 place-items-center md:w-9 text-xl font-black`}
        style={won ? { background: color, color: readableOn(team?.color ?? "#5f6480") } : undefined}
      >
        {score ?? ""}
      </span>
    </div>
  );
}

function describe(m: KnockoutMatch): string {
  const h = m.home?.name ?? "to be decided";
  const a = m.away?.name ?? "to be decided";
  if (m.status !== "complete" || !m.result) return `${h} versus ${a}, not played yet`;
  const pens = m.result.penalties ? `, ${m.result.penalties.home}–${m.result.penalties.away} on penalties` : "";
  const out = m.result.retired ? `, ${m.result.retired === "home" ? h : a} ${m.result.walkover ? "did not turn up" : "retired"}` : "";
  return `${h} ${m.result.home}, ${a} ${m.result.away}${pens}${out}. Winner ${m.winner?.name}`;
}
