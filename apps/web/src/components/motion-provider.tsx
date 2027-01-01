"use client";

import type { ReactNode } from "react";
import { LazyMotion, MotionConfig } from "motion/react";

// Springs and gestures load after first paint. Until then, and with reduced motion, everything works
// without movement.
const features = () => import("motion/react").then((m) => m.domMax);

export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 420, damping: 34 }}>
      <LazyMotion strict features={features}>{children}</LazyMotion>
    </MotionConfig>
  );
}
