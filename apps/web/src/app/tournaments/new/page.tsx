import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/page-hero";
import { clubsToHostIn } from "@/lib/workspace";
import { CreateTournament } from "./create-tournament";

export const metadata: Metadata = { title: "Create tournament" };

/** Lets a signed-in organizer keep the tournament in a club. Everyone else keeps it on this device. */
async function WhereToKeep({ searchParams }: { searchParams: PageProps<"/tournaments/new">["searchParams"] }) {
  const [clubs, { club }] = await Promise.all([clubsToHostIn(), searchParams]);
  if (!clubs.length) return null;
  return (
    <section aria-labelledby="where" className="grid gap-4 sm:grid-cols-2">
      <h2 id="where" className="headline col-span-full text-3xl">Where to keep it</h2>
      <label className="grid gap-2"><span className="text-sm font-semibold">Keep it in</span>
        <select name="club" className="field" defaultValue={clubs.some((c) => c.id === club) ? String(club) : ""}>
          <option value="">This device only</option>
          {clubs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      <p className="self-end text-sm text-ink-2">In a club, everyone there can open it and every result shows who recorded it.</p>
    </section>
  );
}

export default function NewTournamentPage(props: PageProps<"/tournaments/new">) {
  return (
    <>
      <PageHero photo="shuttle" title="Create a tournament" lead="Pick the sport, the format and who is playing. Results can go in the moment it is created." />
      <div className="mx-auto max-w-5xl px-4 pb-16 sm:px-8">
        <CreateTournament where={<Suspense fallback={null}><WhereToKeep searchParams={props.searchParams} /></Suspense>} />
      </div>
    </>
  );
}
