import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PlusCircle } from "@phosphor-icons/react/dist/ssr";
import { ExampleChip } from "@/components/example-chip";
import { Dashboard } from "@/components/host/dashboard";
import { ApiDown, HostSkeleton } from "@/components/host/states";
import { getWorkspace } from "@/lib/workspace";

export const metadata: Metadata = { title: "Host" };

export default function HostPage() {
  return (
    <div className="px-4 pb-16 pt-8 sm:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="headline text-4xl sm:text-5xl">Host</h1>
        <Link href="/tournaments/new" className="btn btn-accent"><PlusCircle size={20} weight="duotone" aria-hidden /> Create a tournament</Link>
      </header>
      <Suspense fallback={<HostSkeleton />}><Overview /></Suspense>
    </div>
  );
}

async function Overview() {
  const w = await getWorkspace();
  if (w.kind === "down") return <ApiDown />;
  return (
    <>
      {w.kind === "example"
        ? <p className="mb-8 mt-3 flex max-w-[64ch] flex-wrap items-center gap-x-3 gap-y-2 text-ink-2"><ExampleChip /> Four invented clubs with played-out results, so you can look round first.</p>
        : <p className="mb-8 mt-3 text-ink-2">{w.clubs.length ? `Hello ${w.name}. Here is where your clubs stand.` : `Hello ${w.name}.`}</p>}
      {w.clubs.length ? <Dashboard clubs={w.clubs} /> : (
        <div className="rounded-card border border-dashed border-line-strong px-6 py-12 text-center">
          <p className="headline text-3xl">No club yet</p>
          <p className="mx-auto mt-3 max-w-[44ch] text-ink-2">Create your club, then its tournaments, people and results live here.</p>
          <Link href="/account" className="btn btn-lg btn-accent mt-6">Create a club</Link>
        </div>
      )}
    </>
  );
}
