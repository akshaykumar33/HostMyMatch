import type { ReactNode } from "react";
import type { ThemeId } from "@/lib/themes";
import { FieldArt } from "./field-art";

/** The page header used across the app: a quiet field colour, a drawing and a headline. */
export function PageHero({ title, lead, children, above, surface }: {
  title: ReactNode; lead?: ReactNode; children?: ReactNode; above?: ReactNode; surface?: ThemeId | undefined;
}) {
  return (
    <header className="relative isolate overflow-hidden bg-field text-field-ink">
      <div className={`${surface ? "surface-art" : "field-fade art-page"} absolute inset-0 -z-10`}>
        <FieldArt {...(surface ? { theme: surface } : {})} className={`${surface ? "lg:w-[46rem]" : "field-tilt lg:w-[var(--page-art-w)]"} absolute right-[-45%] top-[58%] w-[150%] -translate-y-1/2 lg:right-[var(--page-art-right)] lg:top-1/2`} />
      </div>
      <div className="mx-auto max-w-7xl px-4 pb-9 pt-10 sm:px-6 sm:pb-12 sm:pt-12">
        {above}
        <h1 className="headline max-w-[18ch] text-4xl sm:text-5xl lg:text-6xl">{title}</h1>
        {lead && <p className="mt-4 max-w-[48ch] text-lg">{lead}</p>}
        {children && <div className="mt-7 flex flex-wrap gap-3">{children}</div>}
      </div>
    </header>
  );
}
