import type { ReactNode, SVGProps } from "react";

// One drawn icon per sport profile (profiles live in @hostmymatch/competition-engine), on a 24-unit grid
// with a 1.8 stroke, built from the thing you would point at: the shuttle, the belt, the board.

const dot = (cx: number, cy: number, r = 1.1) => <circle cx={cx} cy={cy} r={r} fill="currentColor" stroke="none" />;

const ICONS: Record<string, ReactNode> = {
  badminton: <><path d="M5 4.5 8.6 15M12 3.5V15M19 4.5 15.4 15M5 4.5l3.5 1L12 3.5l3.5 2 3.5-1M6.6 9.5h10.8" /><path d="M8 15h8v1.5a4 4 0 0 1-8 0z" /></>,
  tennis: <><circle cx="12" cy="12" r="8.5" /><path d="M5.8 6.2a8.2 8.2 0 0 1 0 11.6M18.2 6.2a8.2 8.2 0 0 0 0 11.6" /></>,
  "table-tennis": <><path d="M14.5 15.5 6.8 7.8a5.6 5.6 0 0 1 8-.5 6.3 6.3 0 0 1 .6 8.8M6.8 7.8a5.8 5.8 0 0 0 .2 7.4l2 2 5.5-1.7" /><path d="m9 15.5-4.5 4.5" strokeWidth="2.6" />{dot(19.5, 18.5, 1.8)}</>,
  pickleball: <><rect x="6.5" y="2.8" width="11" height="12.4" rx="4" /><path d="M12 15.2V21" strokeWidth="2.8" />{dot(10, 7)}{dot(14, 7)}{dot(10, 11)}{dot(14, 11)}</>,
  padel: <><path d="M12 2.8c4 0 6 2.9 6 6.1 0 3.4-2.6 5.3-4.4 7.1h-3.2C8.6 14.2 6 12.3 6 8.9c0-3.2 2-6.1 6-6.1Z" /><path d="M12 16v5" strokeWidth="2.8" />{dot(12, 6.5)}{dot(9.5, 9)}{dot(14.5, 9)}{dot(12, 11.5)}</>,
  karate: <><path d="M3 9.5h18v4H3zM9.8 9.5h4.4v4H9.8z" /><path d="m10.5 13.5-3.3 7M13.5 13.5l3.3 7" strokeWidth="2.6" /></>,
  judo: <><path d="M8 3 4 6v14h16V6l-4-3" /><path d="m8 3 7 10M16 3l-4 5.6M4 15h16" /><path d="M12 15v4" strokeWidth="2.6" /></>,
  taekwondo: <><path d="M12 2.8 19.5 6v6c0 4.6-3.2 7.6-7.5 9.2C7.7 19.6 4.5 16.6 4.5 12V6z" /><circle cx="12" cy="11.5" r="3.2" /></>,
  bjj: <><path d="M3 8.5h18v6H3zM14.5 8.5v6M18 8.5v6" /><path d="M5.5 19h13" opacity=".6" /></>,
  boxing: <><path d="M7 15V8.5A4.5 4.5 0 0 1 11.5 4h2A4.5 4.5 0 0 1 18 8.5V12l-1.5 3.5M7 10.5H5.8a2 2 0 0 0 0 4H7M7 15h9.5v4.5H7z" /><path d="M7 11.5h4.5" /></>,
  combat: <><path d="M3 3h18v18H3z" /><path d="M6.5 6.5h11v11h-11z" /><path d="M10 10.5v3M14 10.5v3" strokeWidth="2.4" /></>,
  football: <><circle cx="12" cy="12" r="8.8" /><path d="m12 7.8 4 2.9-1.5 4.7h-5L8 10.7zM12 7.8V3.3M16 10.7l4.3-1.4M14.5 15.4l2.7 3.7M9.5 15.4l-2.7 3.7M8 10.7 3.7 9.3" /></>,
  cricket: <><path d="m14.5 4.2 3.3 3.3-9 9-3.3-3.3zM17.8 7.5" /><path d="m16.5 5.5 3-3" strokeWidth="2.6" />{dot(17.5, 17.5, 2.6)}</>,
  basketball: <><circle cx="12" cy="12" r="8.8" /><path d="M3.2 12h17.6M12 3.2v17.6M5.8 5.8a8.8 8.8 0 0 1 0 12.4M18.2 5.8a8.8 8.8 0 0 0 0 12.4" /></>,
  hockey: <><path d="m17.5 3-6.2 13.2a4 4 0 0 1-7 .6l-.8-1.3" strokeWidth="2.4" />{dot(17, 18.5, 2.2)}</>,
  volleyball: <><circle cx="12" cy="12" r="8.8" /><path d="M12 12a9 9 0 0 1 4-7.8M12 12a9 9 0 0 1-8.7.5M12 12a9 9 0 0 1 4.8 7.3M8 4.2A12 12 0 0 1 20.3 9M4.2 16.4A12 12 0 0 1 8.4 4M19.6 16.5A12 12 0 0 1 9 20.3" /></>,
  kabaddi: <><path d="M3 4.5h18v15H3zM12 4.5v15" /><path d="M7.5 4.5v15M16.5 4.5v15" strokeDasharray="1.5 2" />{dot(14.3, 12, 1.7)}</>,
  chess: <><path d="M7 20.5h10M8.5 17.5h7.5c.6-4-.2-6.3-1.3-8.2C13.4 7 11.8 5.8 9.5 5.5L9 3.5 7.3 6.2 5 11l1.7 1.5 3-1.3c.6 1.8-1.2 3-1.2 6.3Z" />{dot(9.3, 8.3, .8)}</>,
  carrom: <><rect x="3" y="3" width="18" height="18" rx="1.5" /><circle cx="12" cy="12" r="3.4" />{dot(5.8, 5.8, 1.3)}{dot(18.2, 5.8, 1.3)}{dot(5.8, 18.2, 1.3)}{dot(18.2, 18.2, 1.3)}</>,
  esports: <><path d="M7.5 7h9a5 5 0 0 1 4.9 4.2l.8 4.3a2.6 2.6 0 0 1-4.7 1.8L15.8 15H8.2l-1.7 2.3a2.6 2.6 0 0 1-4.7-1.8l.8-4.3A5 5 0 0 1 7.5 7Z" /><path d="M8.5 9.3v3.4M6.8 11h3.4" />{dot(15, 12.2)}{dot(17.3, 9.8)}</>,
  other: <><path d="M4 5h6v5.5h5M4 19h6v-5.5M15 10.5h5M10 10.5v3" /></>,
};

export function SportIcon({ sport, size = 24, ...rest }: { sport: string | undefined; size?: number } & Omit<SVGProps<SVGSVGElement>, "width" | "height">) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...rest}>
      {ICONS[sport ?? "other"] ?? ICONS.other}
    </svg>
  );
}
