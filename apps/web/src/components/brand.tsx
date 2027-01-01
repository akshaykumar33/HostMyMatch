// The mark is an H made by two sides leaning in to meet, and the head above them turns the same shape
// into one player with both arms up. No single sport owns it.

/** The mark's geometry on a 40-unit square, shared with the icon files (scripts/icons.mjs). */
export const MARK_PATH = "M10 9.5C10 15 13.4 16.5 13.4 21.5C13.4 26 10 27.5 10 31.5M30 9.5C30 15 26.6 16.5 26.6 21.5C26.6 26 30 27.5 30 31.5M13.4 21.5H26.6";
export const MARK_STROKE = 6.4;
export const MARK_HEAD = [20, 11, 3.8] as const;

export function Mark({ size = 32 }: { size?: number }) {
  const [cx, cy, r] = MARK_HEAD;
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden className="shrink-0">
      <rect width="40" height="40" rx="11" fill="var(--brand, var(--field))" />
      <path d={MARK_PATH} fill="none" stroke="var(--brand-ink, var(--field-ink))" strokeWidth={MARK_STROKE} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={r} fill="var(--brand-mark, var(--field-mark))" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <Mark size={38} />
      <span className="-skew-x-6 font-[family-name:var(--font-violet)] text-[15px] font-extrabold uppercase leading-[1.02] tracking-[-0.01em] [word-spacing:0.08em]">
        Host<span className="block">My Match</span>
      </span>
    </span>
  );
}
