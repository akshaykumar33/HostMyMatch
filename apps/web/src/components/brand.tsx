// The mark is an H drawn as a court seen from above: two sidelines, the net between them, and one
// player on each side in diagonal service position. No single sport owns it.

/** The mark's geometry on a 40-unit square, shared with the icon files (scripts/icons.mjs). */
export const MARK_PATH = "M7 9h5.5v8.4h15V9H33v22h-5.5v-8.4h-15V31H7z";
export const MARK_DOTS = [[22.9, 12.1], [17.1, 27.9]] as const;

export function Mark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden className="shrink-0">
      <rect width="40" height="40" rx="9" fill="var(--field)" />
      <path d={MARK_PATH} fill="var(--field-ink)" />
      {MARK_DOTS.map(([cx, cy]) => <circle key={cy} cx={cx} cy={cy} r="3.1" fill="var(--field-mark)" />)}
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <Mark size={34} />
      <span className="text-[19px] font-bold leading-none tracking-[-0.035em]">HostMyMatch</span>
    </span>
  );
}
