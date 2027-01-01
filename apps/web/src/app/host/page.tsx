import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin, Trophy, Users } from "lucide-react";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "Host" };

export default function HostPage() {
  return (
    <>
    <PageHero title="What are you hosting?" lead="Pick one. You can invite co-organizers and scorers once it is created." />
    <div className="mx-auto max-w-5xl px-4 pb-16 sm:px-6">

      <div className="mt-10 grid gap-4">
        <Link href="/tournaments/new" className="card card-hover group grid gap-4 p-6 sm:grid-cols-[auto_1fr_auto] sm:items-center">
          <span className="grid size-14 place-items-center rounded-xl bg-accent text-accent-ink"><Trophy size={28} aria-hidden /></span>
          <span>
            <span className="headline block text-4xl">A tournament</span>
            <span className="mt-1 block text-ink-2">Knockout, double elimination, league, groups then knockout, or Swiss. Any sport or esport.</span>
          </span>
          <ArrowRight className="text-ink-3 group-hover:text-accent-text" aria-hidden />
        </Link>

        {[
          { icon: Users, title: "A casual match", text: "Post a game, fill the spots, find an opponent team, split the cost.", when: "Coming later" },
          { icon: MapPin, title: "At a venue", text: "Book a hall, court or turf slot and host your match there.", when: "Coming later" },
        ].map(({ icon: Icon, title, text, when }) => (
          <div key={title} aria-disabled className="card grid gap-4 p-6 opacity-80 sm:grid-cols-[auto_1fr_auto] sm:items-center">
            <span className="grid size-14 place-items-center rounded-xl bg-surface-2 text-ink-2"><Icon size={28} aria-hidden /></span>
            <span>
              <span className="headline block text-4xl text-ink-2">{title}</span>
              <span className="mt-1 block text-ink-3">{text}</span>
            </span>
            <span className="chip bg-surface-3 px-3 py-1 text-xs font-bold text-ink-2">{when}</span>
          </div>
        ))}
      </div>
    </div>
    </>
  );
}
