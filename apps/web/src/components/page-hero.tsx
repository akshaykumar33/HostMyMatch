import type { ReactNode } from "react";
import type { ThemeId } from "@/lib/themes";
import type { PhotoKey } from "@/lib/photos";
import { FieldArt } from "./field-art";
import { Photo } from "./photo";

/** The page header used across the app: a quiet field colour, a headline, and a photo or a drawing beside it. */
export function PageHero({ title, lead, children, above, surface, photo }: {
  title: ReactNode; lead?: ReactNode; children?: ReactNode; above?: ReactNode; surface?: ThemeId | undefined; photo?: PhotoKey;
}) {
  return (
    <header className="relative isolate overflow-hidden bg-field text-field-ink">
      {!photo && (
        <div className={`${surface ? "surface-art" : "field-fade art-page"} absolute inset-0 -z-10`}>
          <FieldArt {...(surface ? { theme: surface } : {})} className={`${surface ? "lg:w-[46rem]" : "field-tilt lg:w-[var(--page-art-w)]"} absolute right-[-45%] top-[58%] w-[150%] -translate-y-1/2 lg:right-[var(--page-art-right)] lg:top-1/2`} />
        </div>
      )}
      <div className={`mx-auto max-w-7xl px-4 pb-9 pt-10 sm:px-6 sm:pb-12 sm:pt-12 ${photo ? "grid gap-8 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:items-center" : ""}`}>
        <div className="min-w-0">
          {above}
          <h1 className="headline max-w-[18ch] text-4xl sm:text-5xl lg:text-6xl">{title}</h1>
          {lead && <p className="mt-4 max-w-[48ch] text-lg">{lead}</p>}
          {children && <div className="mt-7 flex flex-wrap gap-3">{children}</div>}
        </div>
        {photo && (
          <div className="relative h-52 overflow-hidden rounded-card sm:h-64 lg:h-80">
            <Photo photo={photo} fade="none" priority sizes="(min-width:768px) 45vw, 100vw" />
          </div>
        )}
      </div>
    </header>
  );
}
