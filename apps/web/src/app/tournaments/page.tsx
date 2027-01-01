import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { TournamentList } from "./tournament-list";

export const metadata: Metadata = { title: "Tournaments" };

export default function TournamentsPage() {
  return (
    <>
      <PageHero title="Tournaments" lead="Everything you are running or playing in. Open one to report scores and follow the bracket.">
        <Link href="/tournaments/new" className="btn btn-lg btn-field">
          Create tournament <ArrowRight size={18} aria-hidden />
        </Link>
      </PageHero>
      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <TournamentList />
      </div>
    </>
  );
}
