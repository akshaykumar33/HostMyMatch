import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { PageHero } from "@/components/page-hero";
import { TournamentList } from "./tournament-list";

export const metadata: Metadata = { title: "Tournaments" };

export default function TournamentsPage() {
  return (
    <>
      <PageHero photo="tennis" title="Tournaments" lead="The ones kept on this device. Tournaments your club runs are under Host.">
        <Link href="/tournaments/new" className="btn btn-lg btn-field">
          Create tournament <ArrowRight weight="bold" size={18} aria-hidden />
        </Link>
        <Link href="/host" className="btn btn-lg btn-field-quiet">Club dashboard</Link>
      </PageHero>
      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <TournamentList />
      </div>
    </>
  );
}
