"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";

/** A number that rolls up to its new value, so a change of score is seen and not just replaced. */
export function Flip({ value }: { value: string | number }) {
  return (
    <span className="relative inline-grid overflow-hidden px-[0.06em]">
      <AnimatePresence initial={false} mode="popLayout">
        <m.span key={value} initial={{ y: "80%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-80%", opacity: 0 }}>{value}</m.span>
      </AnimatePresence>
    </span>
  );
}
