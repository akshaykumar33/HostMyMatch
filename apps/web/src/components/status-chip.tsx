// Status colours follow start.gg's convention: blue upcoming, green in progress, grey finished.
const styles = {
  upcoming: { label: "Upcoming", cls: "bg-upcoming/15 text-[#9db5ff]" },
  live: { label: "In progress", cls: "bg-live/15 text-[#7fe0aa]" },
  finished: { label: "Finished", cls: "bg-surface-3 text-ink-2" },
} as const;

export type Status = keyof typeof styles;

export function statusOf(played: number, total: number): Status {
  if (played === 0) return "upcoming";
  return played >= total ? "finished" : "live";
}

export function StatusChip({ status }: { status: Status }) {
  const s = styles[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-semibold ${s.cls}`}>
      {status === "live" && <span aria-hidden className="live-dot size-1.5 rounded-full bg-live" />}
      {s.label}
    </span>
  );
}
