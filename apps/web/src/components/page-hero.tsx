import type { ReactNode } from "react";
import type { ThemeId } from "@/lib/themes";
import { FieldArt } from "./field-art";

/** The page header used across the app: the theme's field colour, its playing surface and a headline. */
export function PageHero({ title, lead, children, above, theme }: {
  title: ReactNode; lead?: ReactNode; children?: ReactNode; above?: ReactNode; theme?: ThemeId | undefined;
}) {
  return (
    <header data-theme={theme} className="relative isolate overflow-hidden bg-field text-field-ink">
      <div className="field-fade art-page absolute inset-0 -z-10">
        <FieldArt {...(theme ? { theme } : {})} className="field-tilt absolute right-[-45%] top-[58%] w-[150%] -translate-y-1/2 lg:right-[var(--page-art-right)] lg:top-1/2 lg:w-[var(--page-art-w)]" />
      </div>
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-12 sm:px-6 sm:pb-14 sm:pt-16">
        {above}
        <h1 className="headline max-w-[14ch] text-5xl sm:text-7xl lg:text-8xl">{title}</h1>
        {lead && <p className="mt-4 max-w-[48ch] text-lg">{lead}</p>}
        {children && <div className="mt-7 flex flex-wrap gap-3">{children}</div>}
      </div>
    </header>
  );
}
