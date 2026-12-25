import type { Participant } from "@hostmymatch/competition-engine";

/**
 * A diagonal band of every entrant's colour, in draw order: the competition's field at a glance.
 * Decorative only; the same teams are listed in the bracket for assistive technology.
 */
export function TeamRibbon({ teams, className = "" }: { teams: Participant[]; className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none overflow-hidden ${className}`}>
      <div className="anim-ribbon -ml-8 flex h-full w-[calc(100%+4rem)]" style={{ transform: "skewX(-18deg)" }}>
        {teams.map((t, i) => (
          <span key={t.id} className="h-full flex-1" style={{ background: t.color, animationDelay: `${i * 30}ms` }} />
        ))}
      </div>
    </div>
  );
}
