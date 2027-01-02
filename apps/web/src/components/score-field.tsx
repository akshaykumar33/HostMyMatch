"use client";

import { useId } from "react";
import { Minus, Plus } from "@phosphor-icons/react/dist/ssr";
import type { CompetitorSide } from "@hostmymatch/competition-engine";
import { SideTag } from "./side-tag";

/** One competitor's score: type it, or tap it up with a thumb from the side of the court. */
export function ScoreField({ name, side, value, onChange, autoFocus = false }: {
  name: string; side?: CompetitorSide | undefined; value: string; onChange: (value: string) => void; autoFocus?: boolean;
}) {
  const id = useId();
  const n = Number(value) || 0;
  const step = "btn min-h-12 flex-1 !px-0 bg-surface-2 hover:bg-surface-3";
  return (
    <div className="grid min-w-0 content-end gap-2 text-center">
      {side && <span className="text-ink-2"><SideTag side={side} /></span>}
      <label htmlFor={id} className="truncate font-semibold">{name}</label>
      <input id={id} autoFocus={autoFocus} inputMode="numeric" autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)}
        className="score h-24 w-full rounded-card border border-line-strong bg-ground text-center text-6xl text-ink" />
      <div className="flex gap-2">
        <button type="button" className={step} disabled={n <= 0} onClick={() => onChange(String(n - 1))} aria-label={`Take one from ${name}`}><Minus weight="bold" size={20} aria-hidden /></button>
        <button type="button" className={step} onClick={() => onChange(String(n + 1))} aria-label={`Add one to ${name}`}><Plus weight="bold" size={20} aria-hidden /></button>
      </div>
    </div>
  );
}
