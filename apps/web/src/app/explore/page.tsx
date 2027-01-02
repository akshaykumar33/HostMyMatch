import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { REAL_LISTINGS } from "@/lib/real-listings";
import { Explorer } from "./explorer";

export const metadata: Metadata = { title: "Explore", description: "Search real competitions and the tournaments on your device by player, sport, format and status." };

export default function ExplorePage() {
  return (
    <>
      <PageHero photo="action" title="Explore" lead="Real competitions with sourced results, next to the tournaments on this device. Tournaments from other hosts are not listed yet." />
      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <Explorer real={REAL_LISTINGS} />
      </div>
    </>
  );
}
