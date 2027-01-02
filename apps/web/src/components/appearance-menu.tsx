"use client";

import { useId } from "react";
import { Monitor, Moon, Palette, Sun, X } from "@phosphor-icons/react/dist/ssr";
import { FieldArt } from "./field-art";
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
        <Palette weight="duotone" size={20} aria-hidden />
      </button>
      <div id={id} popover="auto" aria-label="Appearance"
        className="sheet fixed max-h-[calc(100dvh-5.5rem)] overflow-y-auto overscroll-contain inset-x-3 bottom-3 top-auto m-0 w-auto rounded-3xl border border-line bg-surface p-5 text-ink shadow-2xl md:inset-x-auto md:bottom-auto md:right-6 md:top-[72px] md:w-[22rem]">
        <div className="flex items-center justify-between">
          <p className="text-lg font-bold">Appearance</p>
          <button type="button" popoverTarget={id} popoverTargetAction="hide" aria-label="Close" className="btn -mr-3 -mt-2 aspect-square !px-0 text-ink-2"><X weight="bold" size={20} aria-hidden /></button>
        </div>
        <fieldset className="mt-2">
          <legend className="sr-only">Light or dark</legend>
          <div className="grid grid-cols-3 gap-1 rounded-2xl bg-surface-2 p-1">
            {MODES.map(({ id: value, label, icon: Icon }) => (
              <label key={value} className="flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold text-ink-2 has-[:checked]:bg-surface has-[:checked]:text-ink has-[:checked]:shadow-sm has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-accent-text">
                <input type="radio" name={`${id}-mode`} checked={mode === value} onChange={() => setAppearance({ mode: value })} className="sr-only" />
                <Icon weight="duotone" size={18} aria-hidden /> {label}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="mt-5">
          <legend className="text-sm font-semibold">Theme</legend>
          <p className="text-sm text-ink-3">Used on every page.</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {THEMES.map((t) => (
              <label key={t.id} className="press relative grid gap-2 rounded-2xl border-2 border-transparent p-1.5 hover:bg-surface-2 has-[:checked]:border-accent-text has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent-text">
                <input type="radio" name={`${id}-theme`} checked={theme === t.id} onChange={() => setAppearance({ theme: t.id })} className="sr-only" />
                <span data-theme={t.id} aria-hidden className="relative flex h-16 items-end overflow-hidden rounded-xl bg-field px-2.5 pb-1.5 text-field-ink">
                  <FieldArt theme={t.id} className="absolute -right-4 -top-2 w-28 opacity-70" />
                  <span className="headline relative text-2xl !leading-none">Aa</span>
                </span>
                <span className="px-1 pb-0.5">
                  <span className="block text-sm font-semibold">{t.name}</span>
                  <span className="block text-xs text-ink-3">{t.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
    </>
  );
}
