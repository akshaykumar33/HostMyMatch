import type { Participant } from "@hostmymatch/competition-engine";

/** Picks near-black or white text for a background, by WCAG relative luminance. */
export function readableOn(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return "#ffffff";
  const n = parseInt(m[1]!, 16);
  const channel = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const L = 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
  return (L + 0.05) / 0.05 > 1.05 / (L + 0.05) ? "#14162b" : "#ffffff";
}

const sizes = {
  sm: "h-5 w-9 text-[13px]",
  md: "h-8 w-14 text-xl",
  lg: "h-16 w-28 text-4xl",
} as const;

/** The team's code on its own colour, cut like a broadcast chip. */
export function TeamBadge({ team, size = "sm" }: { team: Participant | null; size?: keyof typeof sizes }) {
  if (!team) {
    return <span aria-hidden className={`${sizes[size]} chip inline-block shrink-0 bg-line`} />;
  }
  const bg = team.color ?? "#5f6480";
  return (
    <span
      aria-hidden
      className={`${sizes[size]} chip inline-grid shrink-0 place-items-center font-extrabold leading-none tracking-normal`}
      style={{ background: bg, color: readableOn(bg) }}
    >
      {team.code ?? team.name.slice(0, 3).toUpperCase()}
    </span>
  );
}
