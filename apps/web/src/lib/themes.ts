// The looks of HostMyMatch (ADR-0009, ADR-0010). A theme is data: colours, type and shape live as CSS custom
// properties in src/app/themes.css under [data-theme]; this file names them and maps sports to them.

export const THEMES = [
  { id: "violet", name: "Violet", hint: "The house look" },
  { id: "court", name: "Court", hint: "Badminton and racket sports" },
  { id: "mat", name: "Mat", hint: "Martial arts" },
  { id: "stadium", name: "Stadium", hint: "Team sports" },
  { id: "arena", name: "Arena", hint: "Esports" },
  { id: "board", name: "Board", hint: "Chess and carrom" },
  { id: "cloud", name: "Cloud", hint: "Soft and sunny" },
  { id: "candy", name: "Candy", hint: "Sweet and playful" },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];
export type Mode = "system" | "light" | "dark";

export const DEFAULT_THEME: ThemeId = "violet";
export const MODE_KEY = "hmm:mode";
export const THEME_KEY = "hmm:theme";

export const isTheme = (v: unknown): v is ThemeId => THEMES.some((t) => t.id === v);

const FAMILY_THEME: Record<string, ThemeId> = {
  racket: "court", combat: "mat", team: "stadium", bat: "stadium", esports: "arena", mind: "board",
};

/** The theme a sport family wears; undefined (keep the visitor's own theme) for "other". */
export const themeForFamily = (family: string): ThemeId | undefined => FAMILY_THEME[family];

/**
 * Runs in <head> before first paint, so a saved theme never flashes. Without JavaScript the page keeps
 * the server's defaults (Violet, dark).
 */
export const BOOT_SCRIPT = `(function(){var d=document.documentElement,m="system",t;try{m=localStorage.getItem("${MODE_KEY}")||m;t=localStorage.getItem("${THEME_KEY}")}catch(e){}
d.dataset.mode=m==="light"||m==="dark"?m:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
if(${JSON.stringify(THEMES.map((t) => t.id))}.indexOf(t)>-1)d.dataset.theme=t})()`;
