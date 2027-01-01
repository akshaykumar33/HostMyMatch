import type { CompetitorSide } from "@hostmymatch/competition-engine";

/** The colour an athlete competes in. Always shown with its name: colour alone never identifies anyone. */
export function SideTag({ side }: { side: CompetitorSide }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
      <span aria-hidden className="size-3 rounded-full border border-line-strong" style={{ background: `var(--side-${side.colour})` }} />
      {side.name}
    </span>
  );
}
