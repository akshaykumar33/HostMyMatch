import { useId, type ReactNode } from "react";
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

/** A round friend's face: two eyes, a smile, warm cheeks. */
function Face({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="-5" r="1.3" fill="var(--field-ink)" /><circle cx="5" r="1.3" fill="var(--field-ink)" />
      <path d="M-2.4 2.2Q0 4.8 2.4 2.2" fill="none" stroke="var(--field-ink)" strokeWidth="1" strokeLinecap="round" />
      <circle cx="-8.4" cy="2.8" r="1.7" fill="var(--field-mark)" opacity="0.35" /><circle cx="8.4" cy="2.8" r="1.7" fill="var(--field-mark)" opacity="0.35" />
    </g>
  );
}

const PUFF = "M-24 10A9 9 0 0 1-21-7A12 12 0 0 1 0-13A11 11 0 0 1 19-6A8.5 8.5 0 0 1 22 10Z";

/** Three clouds with opinions about the weather, and a shuttle passing by. */
function Cloud() {
  return (
    <svg viewBox="0 0 130 84">
      <circle cx="98" cy="20" r="12" fill="#ffd76a" />
      {[[40, 52, 1.35], [96, 34, 0.9], [104, 68, 0.7]].map(([x, y, s], i) => (
        <g key={i} className="art-float" style={{ animationDelay: `${i * -1.7}s` }}>
          <path d={PUFF} transform={`translate(${x} ${y}) scale(${s})`} fill="#ffffff" />
          <Face x={x!} y={y!} s={s!} />
        </g>
      ))}
    </svg>
  );
}

/** A very pleased shuttlecock among sweets. */
function Candy() {
  return (
    <svg viewBox="0 0 130 84">
      <g className="art-float">
        <path d="M44 10Q52 15 60 9Q68 14 76 9Q84 15 92 10L82 46H54Z" fill="#ffffff" />
        <path d="M60 9L64 46M76 9L72 46M49 27H87" stroke="var(--field-mark)" strokeWidth="1.5" opacity="0.45" fill="none" />
        <path d="M51 45H85V54A17 17 0 0 1 51 54Z" fill="#fff6d8" /><Face x={68} y={54} s={1.15} />
      </g>
      {[[20, 24, "#ffffff"], [112, 56, "var(--field-mark)"], [24, 64, "#ffd76a"], [114, 20, "#8fd8c4"]].map(([x, y, c], i) => (
        <g key={i} className="art-float" style={{ animationDelay: `${i * -1.1}s` }}><circle cx={x} cy={y} r="5.5" fill={c as string} /><circle cx={Number(x) - 1.7} cy={Number(y) - 1.8} r="1.4" fill="#ffffff" opacity="0.8" /></g>
      ))}
    </svg>
  );
}

/** The trophy everyone is here for, with a shuttle and a glove's worth of sport in orbit. The home page shows it when the live 3D scene cannot run. */
function Violet() {
  // Unique per copy: a gradient inside a hidden copy of this drawing would paint nothing.
  const id = useId();
  return (
    <svg viewBox="0 0 130 84">
      <defs>
        <radialGradient id={`${id}orb`} cx="0.35" cy="0.3"><stop stopColor="#dcd5ff" /><stop offset="1" stopColor="#a99bff" /></radialGradient>
        <linearGradient id={`${id}gold`} x1="0" x2="1"><stop stopColor="#ffd98a" /><stop offset="0.45" stopColor="#ffb938" /><stop offset="1" stopColor="#e58a1c" /></linearGradient>
      </defs>
      <circle cx="70" cy="42" r="35" fill={`url(#${id}orb)`} />
      <g fill="none" stroke="#ffffff" strokeWidth="0.7">
        <ellipse cx="70" cy="46" rx="54" ry="15" opacity="0.55" transform="rotate(-14 70 46)" /><ellipse cx="70" cy="46" rx="45" ry="11" opacity="0.3" transform="rotate(-14 70 46)" />
      </g>
      <g className="art-float">
        <path d="M58 23H49.5C48 34 54 41 62 42M82 23H90.5C92 34 86 41 78 42" fill="none" stroke={`url(#${id}gold)`} strokeWidth="3.4" strokeLinecap="round" />
        <path d="M56 17H84C84 36 80 47 70 48C60 47 56 36 56 17Z" fill={`url(#${id}gold)`} />
        <path d="M60.5 21C60.7 33 62.5 39 65.5 42" fill="none" stroke="#fff3d0" strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
        <path d="M67.5 47H72.5L74 57H66Z" fill="#e58a1c" /><rect x="58" y="56.5" width="24" height="10" rx="2.5" fill="#202044" /><rect x="65" y="59.5" width="10" height="4" rx="1" fill="#ffb938" />
        <path d="M70 24L72.1 28.4L77 29L73.4 32.3L74.3 37L70 34.7L65.7 37L66.6 32.3L63 29L67.9 28.4Z" fill="#fff3d0" />
      </g>
      <g className="art-float" style={{ animationDelay: "-1.8s" }}>
        <g transform="translate(24 30) rotate(-32)">
          <path d="M-9 -15Q-6 -18 -3 -15Q0 -18 3 -15Q6 -18 9 -15L4.5 4H-4.5Z" fill="#ffffff" stroke="#a99bff" strokeWidth="0.6" /><path d="M-3 -15L-1.5 4M3 -15L1.5 4M-6.8 -6H6.8" stroke="#a99bff" strokeWidth="0.7" />
          <path d="M-5 3.5H5V6A5 5 0 0 1-5 6Z" fill="#fff3d0" /><path d="M-5 3.5H5" stroke="#79dcc0" strokeWidth="1.6" />
        </g>
      </g>
      <g className="art-float" style={{ animationDelay: "-3.2s" }}>
        <circle cx="114" cy="58" r="9" fill="#ff786f" /><path d="M105.7 54.5Q114 58 122.3 54.5M105.7 61.5Q114 58 122.3 61.5" fill="none" stroke="#ffffff" strokeWidth="1" opacity="0.8" />
      </g>
      <circle cx="109" cy="17" r="3.2" fill="#79dcc0" /><circle cx="94" cy="75" r="2.2" fill="#ffb938" /><circle cx="14" cy="55" r="1.5" fill="#ffffff" />
    </svg>
  );
}

const ART: Record<ThemeId, () => ReactNode> = { violet: Violet, court: Court, mat: Mat, stadium: Stadium, arena: Arena, board: Board, cloud: Cloud, candy: Candy };

/**
 * The surface for one theme, or, without a theme, for whichever theme the page is wearing. That one is
 * only known in the browser, so all are rendered and CSS shows the right one.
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
