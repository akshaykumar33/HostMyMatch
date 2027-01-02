import type { ComponentType, ReactNode, SVGProps } from "react";
import { Basketball, BoxingGlove, Cricket, GameController, Hockey, PingPong, Racquet, SoccerBall, TennisBall, Trophy, Volleyball } from "@phosphor-icons/react/dist/ssr";
import type { IconProps } from "@phosphor-icons/react";
import { sportById, type SportProfile } from "@hostmymatch/competition-engine";

// One two-tone icon per sport profile. Phosphor draws most of them; the sports it does not have are drawn
// here the same way: a 24-unit grid, a 1.5 stroke, and a soft fill behind the main shape.

const PHOSPHOR: Record<string, ComponentType<IconProps>> = {
  tennis: TennisBall, "table-tennis": PingPong, padel: Racquet, boxing: BoxingGlove, football: SoccerBall, cricket: Cricket,
  basketball: Basketball, hockey: Hockey, volleyball: Volleyball, esports: GameController, other: Trophy,
};

const dot = (cx: number, cy: number, r = 1.1) => <circle cx={cx} cy={cy} r={r} fill="currentColor" stroke="none" />;
const tint = (d: string) => <path d={d} fill="currentColor" stroke="none" opacity=".22" />;

const DRAWN: Record<string, ReactNode> = {
  badminton: <>{tint("M5 4.5 8.5 5.5 12 3.5 15.5 5.5 19 4.5 15.4 15H8.6Z")}<path d="M5 4.5 8.6 15M12 3.5V15M19 4.5 15.4 15M5 4.5l3.5 1L12 3.5l3.5 2 3.5-1M6.6 9.5h10.8" /><path d="M8 15h8v1.5a4 4 0 0 1-8 0z" /></>,
  pickleball: <>{tint("M10.5 2.8h3a4 4 0 0 1 4 4v4.4a4 4 0 0 1-4 4h-3a4 4 0 0 1-4-4V6.8a4 4 0 0 1 4-4Z")}<rect x="6.5" y="2.8" width="11" height="12.4" rx="4" /><path d="M10.6 15.2V21h2.8v-5.8" />{dot(10, 7)}{dot(14, 7)}{dot(10, 11)}{dot(14, 11)}</>,
  karate: <>{tint("M3 9.5h18v4H3z")}<path d="M3 9.5h18v4H3zM9.8 9.5h4.4v4H9.8z" /><path d="m10 13.5-3.6 7 2.6.5 3-7.5 3 7.5 2.6-.5-3.6-7" /></>,
  judo: <>{tint("M8 3 4 6v14h16V6l-4-3-4 5.600Z")}<path d="M8 3 4 6v14h16V6l-4-3" /><path d="m8 3 7 10M16 3l-4 5.600M4 14h16M4 17h16" /></>,
  taekwondo: <>{tint("M12 2.8 19.5 6v6c0 4.6-3.2 7.6-7.5 9.200C7.7 19.6 4.5 16.6 4.5 12V6z")}<path d="M12 2.8 19.5 6v6c0 4.6-3.2 7.6-7.5 9.200C7.7 19.6 4.5 16.6 4.5 12V6z" /><circle cx="12" cy="11.5" r="3.2" /></>,
  bjj: <>{tint("M3 8h18v6H3z")}<path d="M3 8h18v6H3zM14.5 8v6M18 8v6" /><path d="M5.5 18h13" /></>,
  combat: <>{tint("M3 3h18v18H3z")}<path d="M3 3h18v18H3z" /><path d="M6.5 6.500h11v11h-11z" /><path d="M10 10.500v3M14 10.500v3" strokeWidth="2.4" /></>,
  kabaddi: <>{tint("M3 4.500h9v15H3z")}<path d="M3 4.500h18v15H3zM12 4.500v15" /><path d="M7.5 4.500v15M16.5 4.500v15" strokeDasharray="1.5 2" />{dot(14.3, 12, 1.7)}</>,
  chess: <>{tint("M8.5 17.500H16c.6-4-.2-6.3-1.3-8.200C13.4 7 11.8 5.8 9.5 5.500L9 3.5 7.3 6.2 5 11l1.7 1.5 3-1.300c.6 1.8-1.2 3-1.2 6.300Z")}<path d="M7 20.500h10M8.5 17.500H16c.6-4-.2-6.3-1.3-8.200C13.4 7 11.8 5.8 9.5 5.500L9 3.5 7.3 6.2 5 11l1.7 1.5 3-1.300c.6 1.8-1.2 3-1.2 6.300Z" />{dot(9.3, 8.3, .8)}</>,
  carrom: <>{tint("M4.5 3h15A1.5 1.5 0 0 1 21 4.500v15a1.5 1.5 0 0 1-1.5 1.500h-15A1.5 1.5 0 0 1 3 19.500v-15A1.5 1.5 0 0 1 4.5 3Z")}<rect x="3" y="3" width="18" height="18" rx="1.5" /><circle cx="12" cy="12" r="3.4" />{dot(5.8, 5.8, 1.3)}{dot(18.2, 5.8, 1.3)}{dot(5.8, 18.2, 1.3)}{dot(18.2, 18.2, 1.3)}</>,
};

export function SportIcon({ sport, size = 24, className }: { sport: string | undefined; size?: number } & Pick<SVGProps<SVGSVGElement>, "className">) {
  const drawn = DRAWN[sport ?? ""];
  const look = { size, "aria-hidden": true, ...(className ? { className } : {}) };
  if (!drawn) {
    const Glyph = PHOSPHOR[sport ?? "other"] ?? Trophy;
    return <Glyph weight="duotone" {...look} />;
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>{drawn}</svg>
  );
}

/** Each family of sports keeps one colour wherever its icon sits on a tile. */
const TONE: Record<SportProfile["family"], string> = {
  racket: "tone-violet", combat: "tone-coral", team: "tone-mint", bat: "tone-amber", mind: "tone-ink", esports: "tone-blue", other: "tone-violet",
};

/** The icon on a soft coloured tile, like an app icon. */
export function SportTile({ sport, size = 44, className = "" }: { sport: string | undefined; size?: number; className?: string }) {
  return (
    <span aria-hidden className={`tile ${TONE[sportById(sport).family]} ${className}`} style={{ width: size, height: size }}>
      <SportIcon sport={sport} size={Math.round(size * 0.62)} />
    </span>
  );
}
