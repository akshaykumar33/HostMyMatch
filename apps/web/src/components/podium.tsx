import type { ParisEvent } from "@/lib/paris-2024";
import { TeamBadge } from "./team-badge";

/** Gold, silver and bronze, named in words so colour is never the only sign. */
export function Podium({ event, className = "" }: { event: Pick<ParisEvent, "gold" | "silver" | "bronze">; className?: string }) {
  return (
    <dl className={`grid gap-3 ${className}`}>
      {([["Gold", event.gold], ["Silver", event.silver], ["Bronze", event.bronze]] as const).map(([medal, side]) => (
        <div key={medal} className="grid grid-cols-[3.75rem_auto_minmax(0,1fr)] items-center gap-3">
          <dt className="text-sm text-ink-2">{medal}</dt>
          <dd className="contents">
            <TeamBadge team={side} />
            <span className={medal === "Gold" ? "font-bold" : ""}>{side.name} <span className="sr-only">({side.code})</span></span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
