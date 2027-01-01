"use client";

import { useRef, useState, type ReactNode } from "react";

/** On a phone a bracket shows one round at a time: swipe, or tap a round. Wider screens show it whole. */
export function RoundScroller({ labels, children }: { labels: string[]; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const columns = () => [...(ref.current?.querySelectorAll<HTMLElement>("[data-round]") ?? [])];

  function onScroll() {
    const left = ref.current!.scrollLeft;
    const distance = columns().map((c) => Math.abs(c.offsetLeft - left));
    setActive(distance.indexOf(Math.min(...distance)));
  }

  function show(i: number) {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    ref.current?.scrollTo({ left: columns()[i]?.offsetLeft ?? 0, behavior: reduced ? "auto" : "smooth" });
  }

  return (
    <>
      {labels.length > 1 && (
        <div role="group" aria-label="Rounds" className="mb-4 flex gap-2 overflow-x-auto pb-1 md:hidden">
          {labels.map((l, i) => (
            <button key={l} type="button" onClick={() => show(i)} aria-current={i === active ? "true" : undefined}
              className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold ${i === active ? "bg-accent text-accent-ink" : "bg-surface-2 text-ink-2"}`}>{l}</button>
          ))}
        </div>
      )}
      <div ref={ref} onScroll={onScroll} className="relative overflow-x-auto pb-3 max-md:snap-x max-md:snap-mandatory" role="region" aria-label="Bracket" tabIndex={0}>
        {children}
      </div>
    </>
  );
}
