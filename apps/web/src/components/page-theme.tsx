"use client";

import { usePageTheme } from "@/lib/appearance";
import type { ThemeId } from "@/lib/themes";

/** Server pages render this to dress the page in one sport's theme. */
export function PageTheme({ theme }: { theme: ThemeId | undefined }) {
  usePageTheme(theme);
  return null;
}
