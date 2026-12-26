import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { TournamentList } from "./tournament-list";

export const metadata: Metadata = { title: "Tournaments" };

export default function TournamentsPage() {
  return (
    <>
      <PageHero photo="stadium" title="Tournaments" lead="Everything you are running or playing in. Open one to report scores and follow the bracket.">
        <Link href="/tournaments/new" className="chip inline-flex h-12 items-center gap-2 bg-volt px-7 font-bold text-night hover:brightness-95">
          Create tournament <ArrowRight size={18} aria-hidden />
        </Link>
      </PageHero>
      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <TournamentList />
      </div>
    </>
  );
}
