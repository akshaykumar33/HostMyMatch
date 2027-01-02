export function HostSkeleton() {
  return (
    <div role="status" className="mt-8 grid gap-6">
      <span className="sr-only">Loading your clubs…</span>
      <div className="h-40 rounded-card bg-surface-2" />
      <div className="grid gap-4 sm:grid-cols-2"><div className="h-64 rounded-card bg-surface-2" /><div className="h-64 rounded-card bg-surface-2" /></div>
    </div>
  );
}

export function ApiDown() {
  return (
    <div role="alert" className="mt-8 rounded-card border border-danger/50 p-6">
      <p className="text-lg font-bold">Your clubs could not be loaded</p>
      <p className="mt-1 text-ink-2">The HostMyMatch server is not answering. Nothing is lost. Try again in a moment.</p>
    </div>
  );
}
