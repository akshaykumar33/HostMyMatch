import type { ReactNode } from "react";
import type { Format } from "@/lib/tournaments";

// How each format flows, in one small drawing.
const dots = (pts: number[][]) => pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3" fill="currentColor" stroke="none" />);

const GLYPHS: Record<Format, ReactNode> = {
  single: <><path d="M6 8H26V22H6M6 42H26V56H6M26 15H48V49H26M48 32H74" />{dots([[78, 32]])}</>,
  double: <><path d="M6 6H24V18H6M24 12H52V26M6 30H24V40H6M24 35H52V26M52 26H74" /><path d="M6 56H52V35" strokeDasharray="3 4" />{dots([[78, 26]])}</>,
  roundRobin: <><path d="M42 6L68 24L58 54H26L16 24ZM42 6L26 54M42 6L58 54M68 24H16M68 24L26 54M16 24L58 54" strokeWidth="1.5" />{dots([[42, 6], [68, 24], [58, 54], [26, 54], [16, 24]])}</>,
  groups: <><rect x="6" y="6" width="22" height="22" rx="5" /><rect x="6" y="36" width="22" height="22" rx="5" /><path d="M28 17H50V47H28M50 32H74" />{dots([[78, 32], [13, 13], [21, 13], [13, 21], [21, 21], [13, 43], [21, 43], [13, 51], [21, 51]])}</>,
  swiss: <><path d="M10 12H32L54 22H76M10 32H32L54 12H76M10 52H32L54 42H76M32 32L54 42M32 52L54 52H76" />{dots([[10, 12], [10, 32], [10, 52], [76, 12], [76, 22], [76, 42], [76, 52]])}</>,
};

export function FormatGlyph({ format, className = "" }: { format: Format; className?: string }) {
  return <svg viewBox="0 0 84 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden className={`w-auto justify-self-start ${className}`}>{GLYPHS[format]}</svg>;
}
