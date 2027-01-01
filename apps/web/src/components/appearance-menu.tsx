"use client";

import { useId } from "react";
import { Monitor, Moon, Palette, Sun, X } from "lucide-react";
import { setAppearance, useAppearance } from "@/lib/appearance";
import { THEMES, type Mode } from "@/lib/themes";

const MODES: { id: Mode; label: string; icon: typeof Sun }[] = [
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
  { id: "system", label: "Auto", icon: Monitor },
];

/** Light, dark or automatic, plus the theme for general pages. A native popover: Esc and outside clicks close it. */
export function AppearanceMenu() {
  const id = useId();
  const { mode, theme } = useAppearance();
  return (
    <>
      <button type="button" popoverTarget={id} aria-label="Appearance" className="btn aspect-square !px-0 text-ink-2 hover:bg-surface-2 hover:text-ink">
        <Palette size={20} aria-hidden />
      </button>
      <div id={id} popover="auto" aria-label="Appearance"
        className="sheet fixed inset-x-3 bottom-3 top-auto m-0 w-auto rounded-3xl border border-line bg-surface p-5 text-ink shadow-2xl md:inset-x-auto md:bottom-auto md:right-6 md:top-[72px] md:w-[22rem]">
        <div className="flex items-center justify-between">
          <p className="text-lg font-bold">Appearance</p>
          <button type="button" popoverTarget={id} popoverTargetAction="hide" aria-label="Close" className="btn -mr-3 -mt-2 aspect-square !px-0 text-ink-2"><X size={20} aria-hidden /></button>
        </div>
        <fieldset className="mt-2">
          <legend className="sr-only">Light or dark</legend>
          <div className="grid grid-cols-3 gap-1 rounded-2xl bg-surface-2 p-1">
            {MODES.map(({ id: value, label, icon: Icon }) => (
              <label key={value} className="flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold text-ink-2 has-[:checked]:bg-surface has-[:checked]:text-ink has-[:checked]:shadow-sm has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-accent-text">
                <input type="radio" name={`${id}-mode`} checked={mode === value} onChange={() => setAppearance({ mode: value })} className="sr-only" />
                <Icon size={16} aria-hidden /> {label}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="mt-5">
          <legend className="text-sm font-semibold">Theme</legend>
          <p className="text-sm text-ink-3">Sport pages and tournaments wear their own.</p>
          <div className="mt-3 grid gap-1">
            {THEMES.map((t) => (
              <label key={t.id} className="flex min-h-14 items-center gap-3 rounded-2xl px-2 hover:bg-surface-2 has-[:checked]:bg-surface-2 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-accent-text">
                <input type="radio" name={`${id}-theme`} checked={theme === t.id} onChange={() => setAppearance({ theme: t.id })} className="peer sr-only" />
                <span data-theme={t.id} aria-hidden className="grid h-10 w-14 shrink-0 place-items-center bg-field text-field-ink" style={{ borderRadius: "min(var(--r-card), 12px)" }}>
                  <span className="headline text-lg !leading-none">Aa</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{t.name}</span>
                  <span className="block text-sm text-ink-3">{t.hint}</span>
                </span>
                <span aria-hidden className="mr-1 hidden size-2.5 rounded-full bg-accent-text peer-checked:block" />
              </label>
            ))}
          </div>
        </fieldset>
      </div>
    </>
  );
}
