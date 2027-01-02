import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PlusCircle, UserPlus } from "@phosphor-icons/react/dist/ssr";
import { can } from "@hostmymatch/authorization";
import { ExampleChip } from "@/components/example-chip";
import { Dashboard } from "@/components/host/dashboard";
import { ApiDown, HostSkeleton } from "@/components/host/states";
import { getPeople, getWorkspace } from "@/lib/workspace";

export const metadata: Metadata = { title: "Club dashboard" };

export default function ClubPage({ params }: PageProps<"/host/[club]">) {
  return <div className="px-4 pb-16 pt-8 sm:px-8"><Suspense fallback={<HostSkeleton />}><ClubDashboard params={params} /></Suspense></div>;
}

async function ClubDashboard({ params }: { params: PageProps<"/host/[club]">["params"] }) {
  const { club: id } = await params;
  const w = await getWorkspace();
  if (w.kind === "down") return <ApiDown />;
  const club = w.clubs.find((c) => c.id === id);
  if (!club) notFound();
  const people = await getPeople(club);
  const example = w.kind === "example";
  return (
    <>
      <nav aria-label="You are here" className="text-sm text-ink-2"><Link href="/host" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">Host</Link></nav>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="headline text-4xl sm:text-5xl">{club.name}</h1>
          <p className="mt-3 text-ink-2">{example ? <ExampleChip /> : <>Your role: <b className="capitalize text-ink">{club.role}</b></>}</p>
        </div>
        {!example && can(club.role, "tournament.create") && <Link href={`/tournaments/new?club=${club.id}`} className="btn btn-accent"><PlusCircle size={20} weight="duotone" aria-hidden /> Create a tournament</Link>}
      </header>
      {club.tournaments === null ? <ApiDown /> : <Dashboard clubs={[club]} />}
      {people.length > 0 && (
        <section aria-labelledby="people" className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="people" className="headline text-3xl">People</h2>
            {!example && can(club.role, "invite.create") && <Link href="/account" className="btn btn-quiet"><UserPlus size={20} weight="duotone" aria-hidden /> Invite someone</Link>}
          </div>
          <ul className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {people.map((p) => (
              <li key={p.id} className="card flex items-center gap-3 p-3">
                <span aria-hidden className="tile tone-violet size-11 text-sm font-bold">{p.name.split(" ").map((x) => x[0]).slice(0, 2).join("")}</span>
                <span className="min-w-0"><span className="block truncate font-semibold">{p.name}</span><span className="block truncate text-sm capitalize text-ink-2">{p.role}</span></span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
