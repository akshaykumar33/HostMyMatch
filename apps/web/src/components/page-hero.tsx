import type { ReactNode } from "react";
import { Speedline } from "./brand";
import { Photo } from "./photo";
import type { PhotoKey } from "@/lib/photos";

/** The page header used across the app: photo, Speedline, a heavy italic headline, then actions. */
export function PageHero({ photo, title, lead, children, size = "md" }: {
  photo: PhotoKey; title: ReactNode; lead?: ReactNode; children?: ReactNode; size?: "md" | "lg";
}) {
  return (
    <header className="relative isolate overflow-hidden border-b border-line">
      <Photo photo={photo} fade="left" priority />
      <div className={`relative mx-auto max-w-7xl px-4 sm:px-6 ${size === "lg" ? "pb-14 pt-24" : "pb-10 pt-14"}`}>
        <Speedline className="h-2.5 w-20" />
        <h1 className={`headline mt-5 text-white ${size === "lg" ? "text-6xl sm:text-8xl" : "text-5xl sm:text-7xl"}`}>{title}</h1>
        {lead && <p className="mt-3 max-w-[54ch] text-lg text-chalk/85">{lead}</p>}
        {children && <div className="mt-7 flex flex-wrap gap-3">{children}</div>}
      </div>
    </header>
  );
}
