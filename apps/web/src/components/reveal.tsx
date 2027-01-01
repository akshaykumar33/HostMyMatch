"use client";

import { useEffect } from "react";

/**
 * Lets items marked data-reveal rise into place as they are scrolled to (GSAP ScrollTrigger). The page is
 * complete without it: items already on screen are left alone, and reduced motion skips it.
 */
export function Reveal() {
  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (gone) return;
      gsap.registerPlugin(ScrollTrigger);
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const below = gsap.utils.toArray<HTMLElement>("[data-reveal]").filter((el) => el.getBoundingClientRect().top > innerHeight);
        gsap.set(below, { y: 48, opacity: 0 });
        ScrollTrigger.batch(below, {
          start: "top 94%",
          once: true,
          onEnter: (items) => gsap.to(items, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out", stagger: { amount: 0.25 }, clearProps: "transform,opacity" }),
        });
      });
      stop = () => media.revert();
    }).catch(() => { /* without the library everything is simply visible */ });
    return () => { gone = true; stop?.(); };
  }, []);
  return null;
}
