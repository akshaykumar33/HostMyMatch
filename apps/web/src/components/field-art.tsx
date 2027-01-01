import type { ReactNode } from "react";
import type { ThemeId } from "@/lib/themes";

// Each theme's playing surface, drawn to scale from above (1 unit = 10 cm, except Arena and Board).
// Lines take the field's ink, moving marks take its mark colour. Decorative: hidden from assistive tech.

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Badminton court, 13.4 x 6.1 m, with a shuttle that leaves fast and drops slow. */
function Court() {
  return (
    <svg viewBox="-4 -4 142 69" fill="none" stroke="currentColor" strokeWidth="0.7">
      <rect width="134" height="61" />
      <path d="M0 4.6H134M0 56.4H134M7.6 0V61M126.4 0V61M47.2 0V61M86.8 0V61M0 30.5H47.2M86.8 30.5H134" />
      <path d="M67 -3V64" strokeWidth="1.2" strokeDasharray="1.2 0.8" />
      <path d="M36 44Q70 -6 106 17" stroke="var(--field-mark)" strokeWidth="0.8" strokeDasharray="1.5 2" opacity="0.8" />
      <g fill="var(--field-mark)" stroke="none">
        <circle cx="36" cy="44" r="3" /><circle cx="106" cy="17" r="3" />
        <g className="art-shuttle" style={{ offsetPath: "path('M36 44Q70 -6 106 17')" }}>
          <path d="M3 0A1.6 1.6 0 0 1 1.4 1.6L-4 3V-3L1.4 -1.6A1.6 1.6 0 0 1 3 0Z" fill="currentColor" />
        </g>
      </g>
    </svg>
  );
}

/** Karate competition area: 8 x 8 m of one-metre mats, the outer ring in another colour, 2 m safety area. */
function Mat() {
  return (
    <svg viewBox="-1 -1 122 122" fill="none" stroke="currentColor" strokeWidth="0.5">
      <rect x="20" y="20" width="80" height="80" fill="currentColor" stroke="none" opacity="0.9" />
      <rect x="30" y="30" width="60" height="60" fill="var(--field)" stroke="none" />
      <path d={range(13).map((i) => `M0 ${i * 10}H120M${i * 10} 0V120`).join("")} opacity="0.45" />
      <rect x="20" y="20" width="80" height="80" strokeWidth="1" />
      <g strokeWidth="2.4" strokeLinecap="square">
        <path className="art-step-left" d="M45 54V66" /><path className="art-step-right" d="M75 54V66" />
      </g>
    </svg>
  );
}

/** Football pitch, 105 x 68 m (1 unit = 1 m). */
function Stadium() {
  return (
    <svg viewBox="-3 -3 111 74" fill="none" stroke="currentColor" strokeWidth="0.5">
      {range(7).map((i) => <rect key={i} x={i * 15} width="7.5" height="68" fill="currentColor" stroke="none" opacity="0.07" />)}
      <rect width="105" height="68" />
      <path d="M52.5 0V68M0 13.84H16.5V54.16H0M105 13.84H88.5V54.16H105M0 24.84H5.5V43.16H0M105 24.84H99.5V43.16H105M16.5 26.7A9.15 9.15 0 0 1 16.5 41.3M88.5 26.7A9.15 9.15 0 0 0 88.5 41.3" />
      <circle cx="52.5" cy="34" r="9.15" />
      <path className="art-draw" pathLength="1" d="M18 52L38 40L60 48L74 22L96 32" stroke="var(--field-mark)" strokeWidth="1.1" strokeLinejoin="round" />
      <g fill="var(--field-mark)" stroke="none">{[[18, 52], [38, 40], [60, 48], [74, 22]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.7" />)}</g>
    </svg>
  );
}

/** A bracket with the winner's route lit. */
function Arena() {
  const column = (x: number, n: number) => range(n).map((i) => {
    const h = 96 / n;
    return <path key={`${x}-${i}`} d={`M${x} ${h * (i + 0.25)}H${x + 18}V${h * (i + 0.75)}H${x}M${x + 18} ${h * (i + 0.5)}H${x + 30}`} />;
  });
  return (
    <svg viewBox="-2 -2 124 100" fill="none" stroke="currentColor" strokeWidth="0.9">
      <g opacity="0.55">{column(0, 4)}{column(30, 2)}{column(60, 1)}</g>
      <path className="art-draw" pathLength="1" d="M0 66H18V60H30V60H48V72H60V72H78V48H112" stroke="var(--field-mark)" strokeWidth="2.2" />
      <circle cx="114" cy="48" r="4" fill="var(--field-mark)" stroke="none" />
    </svg>
  );
}

/** Chessboard with a knight's route. */
function Board() {
  return (
    <svg viewBox="-2 -2 84 84" fill="currentColor">
      {range(64).filter((i) => (i + Math.floor(i / 8)) % 2 === 1).map((i) => <rect key={i} x={(i % 8) * 10} y={Math.floor(i / 8) * 10} width="10" height="10" opacity="0.2" />)}
      <rect width="80" height="80" fill="none" stroke="currentColor" strokeWidth="0.8" />
      <path className="art-draw" pathLength="1" d="M15 75H25V55H45V45H55V25H75V15" fill="none" stroke="var(--field-mark)" strokeWidth="1.6" />
      {[[15, 75], [25, 55], [45, 45], [55, 25], [75, 15]].map(([x, y]) => <circle key={y} cx={x} cy={y} r="2.8" fill="var(--field-mark)" />)}
    </svg>
  );
}

const ART: Record<ThemeId, () => ReactNode> = { court: Court, mat: Mat, stadium: Stadium, arena: Arena, board: Board };

/**
 * The surface for one theme, or, without a theme, for whichever theme the page is wearing. That one is
 * only known in the browser, so all five are rendered and CSS shows the right one.
 */
export function FieldArt({ theme, className = "" }: { theme?: ThemeId; className?: string }) {
  const entries = Object.entries(ART) as [ThemeId, () => ReactNode][];
  return (
    <div aria-hidden className={`field-art pointer-events-none ${className}`}>
      {entries.filter(([id]) => !theme || id === theme).map(([id, Art]) => (
        <div key={id} style={theme ? undefined : { display: `var(--show-${id}, none)` }}><Art /></div>
      ))}
    </div>
  );
}
