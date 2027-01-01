// The looks of HostMyMatch (ADR-0009, ADR-0010, ADR-0012). A theme is data: colours, type and shape live as CSS custom
// properties in src/app/themes.css under [data-theme]; this file names them. One theme covers every page. A sport is told apart by its icon and its playing surface.

export const THEMES = [
  { id: "violet", name: "Violet", hint: "The house look" },
  { id: "court", name: "Court", hint: "Green and white" },
  { id: "mat", name: "Mat", hint: "Red and blue" },
  { id: "stadium", name: "Stadium", hint: "Under floodlights" },
  { id: "arena", name: "Arena", hint: "Neon and dark" },
  { id: "board", name: "Board", hint: "Warm wood" },
  { id: "cloud", name: "Cloud", hint: "Soft and sunny" },
  { id: "candy", name: "Candy", hint: "Sweet and playful" },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];
export type Mode = "system" | "light" | "dark";

export const DEFAULT_THEME: ThemeId = "violet";
export const MODE_KEY = "hmm:mode";
export const THEME_KEY = "hmm:theme";

export const isTheme = (v: unknown): v is ThemeId => THEMES.some((t) => t.id === v);

const FAMILY_SURFACE: Record<string, ThemeId> = {
  racket: "court", combat: "mat", team: "stadium", bat: "stadium", esports: "arena", mind: "board",
};

/** Whose drawing shows a sport family's playing surface; undefined for "other". It never changes the colours. */
export const surfaceForFamily = (family: string): ThemeId | undefined => FAMILY_SURFACE[family];

/**
 * Runs in <head> before first paint, so a saved theme never flashes. Without JavaScript the page keeps
 * the server's defaults (Violet, dark).
 */
export const BOOT_SCRIPT = `(function(){var d=document.documentElement,m="system",t;try{m=localStorage.getItem("${MODE_KEY}")||m;t=localStorage.getItem("${THEME_KEY}")}catch(e){}
d.dataset.mode=m==="light"||m==="dark"?m:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
if(${JSON.stringify(THEMES.map((t) => t.id))}.indexOf(t)>-1)d.dataset.theme=t})()`;
