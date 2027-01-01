"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import { DEFAULT_THEME, MODE_KEY, THEME_KEY, isTheme, type Mode, type ThemeId } from "./themes";

// The visitor's choice (mode and theme) is stored in this browser. A page about one sport can override
// the theme while it is open; the override never touches the saved choice.

interface Appearance { mode: Mode; theme: ThemeId }

const SERVER: Appearance = { mode: "system", theme: DEFAULT_THEME };
const listeners = new Set<() => void>();
const overrides: ThemeId[] = [];
let saved: Appearance | undefined;

const get = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };
const put = (key: string, value: string) => { try { localStorage.setItem(key, value); } catch { /* storage blocked: lasts until reload */ } };

function load(): Appearance {
  const mode = get(MODE_KEY);
  const theme = get(THEME_KEY);
  return { mode: mode === "light" || mode === "dark" ? mode : "system", theme: isTheme(theme) ? theme : DEFAULT_THEME };
}

const snapshot = () => (saved ??= load());

function apply() {
  const { mode, theme } = snapshot();
  const root = document.documentElement;
  root.dataset.mode = mode === "system" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : mode;
  root.dataset.theme = overrides.at(-1) ?? theme;
  const ground = getComputedStyle(root).getPropertyValue("--ground").trim();
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", ground);
}

function subscribe(listener: () => void) {
  const media = matchMedia("(prefers-color-scheme: dark)");
  const onStorage = (e: StorageEvent) => {
    if (e.key !== MODE_KEY && e.key !== THEME_KEY) return;
    saved = undefined;
    apply();
    listener();
  };
  listeners.add(listener);
  media.addEventListener("change", apply);
  window.addEventListener("storage", onStorage);
  apply();
  return () => {
    listeners.delete(listener);
    media.removeEventListener("change", apply);
    window.removeEventListener("storage", onStorage);
  };
}

export function setAppearance(change: Partial<Appearance>) {
  saved = { ...snapshot(), ...change };
  put(MODE_KEY, saved.mode);
  put(THEME_KEY, saved.theme);
  apply();
  listeners.forEach((l) => l());
}

export const useAppearance = () => useSyncExternalStore(subscribe, snapshot, () => SERVER);

/** Dresses the whole page, navigation included, in a sport's theme while the caller is mounted. */
export function usePageTheme(theme: ThemeId | undefined) {
  useLayoutEffect(() => {
    if (!theme) return;
    overrides.push(theme);
    apply();
    return () => {
      overrides.splice(overrides.lastIndexOf(theme), 1);
      apply();
    };
  }, [theme]);
}
