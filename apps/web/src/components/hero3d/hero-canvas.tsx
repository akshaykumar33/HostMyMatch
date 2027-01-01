"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { FieldArt } from "@/components/field-art";
import type { HeroScene } from "./scene";

type State = "waiting" | "webgpu" | "webgl" | "none";

/**
 * Mounts the 3D scene over its parent section once the page is idle. The page is complete without it: if the
 * browser has no 3D, or the visitor asked to save data, a drawing takes its place.
 */
export function HeroCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const running = useRef<HeroScene>(null);
  const [state, setState] = useState<State>("waiting");
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas?.closest("section");
    if (!canvas || !hero) return;
    let gone = false;
    const begin = async () => {
      if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return setState("none");
      try {
        const { startHero } = await import("./scene");
        if (gone) return;
        const scene = await startHero(canvas, hero);
        if (gone) return scene.dispose();
        running.current = scene;
        setState(scene.backend);
      } catch (error) {
        console.warn("3D scene unavailable, showing the drawing instead.", error);
        if (!gone) setState("none");
      }
    };
    // Safari has no requestIdleCallback.
    const hasIdle = "requestIdleCallback" in window;
    const idle = hasIdle ? requestIdleCallback(() => void begin(), { timeout: 1500 }) : setTimeout(() => void begin(), 300) as unknown as number;
    return () => {
      gone = true;
      if (hasIdle) cancelIdleCallback(idle);
      else clearTimeout(idle);
      running.current?.dispose();
      running.current = null;
    };
  }, []);

  return (
    <>
      <div aria-hidden data-scene={state} className="pointer-events-none absolute inset-0 z-10">
        {state === "none"
          ? <FieldArt theme="violet" className="absolute bottom-0 right-0 w-[min(34rem,80%)] opacity-60" />
          : <canvas ref={ref} className={`size-full transition-opacity duration-700 motion-reduce:transition-none ${state === "waiting" ? "opacity-0" : "opacity-100"}`} />}
      </div>
      {(state === "webgpu" || state === "webgl") && (
        <button
          type="button"
          aria-label={paused ? "Play the animation" : "Pause the animation"}
          onClick={() => { running.current?.pause(!paused); setPaused(!paused); }}
          className="press absolute right-4 top-4 z-20 grid size-11 place-items-center rounded-full border border-current bg-field text-field-ink motion-reduce:hidden"
        >
          {paused ? <Play size={18} aria-hidden /> : <Pause size={18} aria-hidden />}
        </button>
      )}
    </>
  );
}
