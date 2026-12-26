// Brand primitives (docs/design/design-system.md §2): the Speedline and the bracket-H mark.

/** Three parallel bars at 12°, Blue into Volt. The one decorative device in the system. */
export function Speedline({ className = "", animate = false }: { className?: string; animate?: boolean }) {
  return (
    <span aria-hidden className={`inline-flex gap-[18%] ${className}`}>
      {["#3d5bff", "#8fb0ff", "#d4ff3a"].map((c, i) => (
        <span
          key={c}
          className={`block h-full flex-1 ${animate ? "anim-sweep" : ""}`}
          style={{ background: c, transform: "skewX(-12deg)", animationDelay: animate ? `${i * 90}ms` : undefined }}
        />
      ))}
    </span>
  );
}

/** The monogram: an H built from two facing brackets, the shape of a match. */
export function Mark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className="shrink-0">
      <rect width="32" height="32" rx="7" fill="#d4ff3a" />
      <path d="M9 8h4v6h6V8h4v16h-4v-6h-6v6H9z" fill="#090b10" transform="skewX(-12) translate(3.4 0)" />
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <Mark size={compact ? 28 : 32} />
      <span className="display text-[22px] leading-none">
        HostMy<span className="text-volt">Match</span>
      </span>
    </span>
  );
}
