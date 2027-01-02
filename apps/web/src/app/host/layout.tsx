import Link from "next/link";
import { Suspense } from "react";
import { FolderOpen } from "@phosphor-icons/react/dist/ssr";
import { ExplorerTree } from "@/components/host/explorer-tree";
import { getWorkspace } from "@/lib/workspace";

export default function HostLayout({ children }: LayoutProps<"/host">) {
  return (
    <div className="mx-auto grid max-w-[100rem] lg:grid-cols-[18rem_minmax(0,1fr)]">
      <Suspense fallback={<div className="min-h-14 border-line lg:border-r" />}><Side /></Suspense>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

async function Side() {
  const w = await getWorkspace();
  if (w.kind === "down") return <div className="border-line lg:border-r" />;
  const tree = <ExplorerTree clubs={w.clubs} />;
  return (
    <div className="border-b border-line bg-surface/60 lg:border-b-0 lg:border-r">
      <details className="lg:hidden">
        <summary className="flex min-h-14 items-center gap-2 px-4 font-semibold sm:px-6"><FolderOpen size={22} weight="duotone" aria-hidden className="text-accent-text" /> Browse clubs and tournaments</summary>
        <div className="px-3 pb-5 sm:px-5">{tree}</div>
      </details>
      <div className="sticky top-16 hidden max-h-[calc(100dvh-4rem)] overflow-y-auto p-3 pb-8 lg:block">
        {tree}
        {w.kind === "example" && <p className="mt-6 px-2 text-sm text-ink-3">Example clubs. <Link href="/account" className="font-semibold text-accent-text underline underline-offset-4">Sign in</Link> to see your own.</p>}
      </div>
    </div>
  );
}
