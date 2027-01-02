"use client";

import { Minus, Plus } from "@phosphor-icons/react/dist/ssr";

/**
 * A whole number with thumb-sized steps either side. Typing still works.
 * Label it with `<label htmlFor={id}>`: a wrapping label would name the first button, not the input.
 */
export function NumberField({ id, value, min, max, noun, onChange }: { id: string; value: number; min: number; max: number; noun: string; onChange: (v: number) => void }) {
  const step = "btn aspect-square min-h-[50px] !px-0 bg-surface-2 hover:bg-surface-3";
  return (
    <span className="flex gap-2">
      <button type="button" className={step} disabled={value <= min} onClick={() => onChange(value - 1)} aria-label={`Fewer ${noun}`}><Minus weight="bold" size={18} aria-hidden /></button>
      <input id={id} type="number" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="field tabular text-center text-lg font-bold" />
      <button type="button" className={step} disabled={value >= max} onClick={() => onChange(value + 1)} aria-label={`More ${noun}`}><Plus weight="bold" size={18} aria-hidden /></button>
    </span>
  );
}
