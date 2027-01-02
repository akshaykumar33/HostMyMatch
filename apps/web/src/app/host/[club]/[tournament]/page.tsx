import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ClockCounterClockwise } from "@phosphor-icons/react/dist/ssr";
import { HostSkeleton } from "@/components/host/states";
import { getHosted, type Activity } from "@/lib/workspace";
import type { Tournament } from "@/lib/tournaments";
import { HostedTournamentView } from "./hosted-view";

export const metadata: Metadata = { title: "Club tournament" };

export default function HostedTournamentPage({ params }: PageProps<"/host/[club]/[tournament]">) {
  return <Suspense fallback={<div className="px-4 pt-8 sm:px-8"><HostSkeleton /></div>}><Hosted params={params} /></Suspense>;
}

async function Hosted({ params }: { params: PageProps<"/host/[club]/[tournament]">["params"] }) {
  const { club, tournament } = await params;
  const h = await getHosted(club, tournament);
  if (!h) notFound();
  return (
    <HostedTournamentView t={h.t} club={club} canReport={h.canReport}
      trail={<nav aria-label="You are here" className="flex flex-wrap items-center gap-2"><Link href="/host" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">Host</Link><span aria-hidden>/</span><Link href={`/host/${club}`} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{h.club.name}</Link></nav>}
      history={h.activity && <History t={h.t} activity={h.activity} />} />
  );
}

const when = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** Who recorded what, newest first. Corrections keep the reason that was given. */
function History({ t, activity }: { t: Tournament; activity: Activity[] }) {
  const name = new Map(t.participants.map((p) => [p.id, p.name]));
  const match = (key: string) => {
    const ids = key.split(":").slice(-2);
    return ids.length === 2 ? ids.map((id) => name.get(id) ?? "?").join(" v ") : `Match ${key}`;
  };
  return (
    <section aria-labelledby="history" className="mt-12">
      <h2 id="history" className="headline flex items-center gap-3 text-3xl"><ClockCounterClockwise size={30} weight="duotone" aria-hidden className="text-accent-text" /> Result history</h2>
      {activity.length === 0 ? <p className="mt-3 text-ink-2">No result recorded yet.</p> : (
        <ol className="mt-5 grid gap-2">
          {activity.map((a) => (
            <li key={a.id} className="card flex flex-wrap items-baseline gap-x-4 gap-y-1 px-4 py-3">
              <span className="font-semibold">{match(a.matchKey)}</span>
              <span className="tabular font-bold">{"cleared" in a.payload ? "Result cleared" : a.payload.walkover ? "Walkover" : `${a.payload.home} - ${a.payload.away}${a.payload.retired ? ", retired" : ""}`}</span>
              <span className="text-sm text-ink-2 sm:ml-auto">{a.by}, {when.format(new Date(a.at))}</span>
              {a.reason && <span className="w-full text-sm text-ink-2">{a.corrected ? "Changed: " : ""}{a.reason}</span>}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
