import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin, Trophy, Users } from "lucide-react";
import { Speedline } from "@/components/brand";

export const metadata: Metadata = { title: "Host" };

export default function HostPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Speedline className="h-2.5 w-20" />
      <h1 className="display mt-5 text-5xl sm:text-6xl">What are you hosting?</h1>
      <p className="mt-3 max-w-[50ch] text-mist">Pick one. You can invite co-organizers and scorers once it is created.</p>

      <div className="mt-10 grid gap-4">
        <Link href="/tournaments/new" className="card card-hover group grid gap-4 p-6 sm:grid-cols-[auto_1fr_auto] sm:items-center">
          <span className="grid size-14 place-items-center rounded-xl bg-volt text-night"><Trophy size={28} aria-hidden /></span>
          <span>
            <span className="display block text-3xl">A tournament</span>
            <span className="mt-1 block text-mist">Knockout, double elimination, league, groups then knockout, or Swiss. Any sport or esport.</span>
          </span>
          <ArrowRight className="text-fog group-hover:text-volt" aria-hidden />
        </Link>

        {[
          { icon: Users, title: "A casual match", text: "Post a game, fill the spots, find an opponent team, split the cost.", when: "Coming in R5" },
          { icon: MapPin, title: "At a venue", text: "Book a turf or court slot and host your match there.", when: "Coming in R6" },
        ].map(({ icon: Icon, title, text, when }) => (
          <div key={title} aria-disabled className="card grid gap-4 p-6 opacity-80 sm:grid-cols-[auto_1fr_auto] sm:items-center">
            <span className="grid size-14 place-items-center rounded-xl bg-concrete text-mist"><Icon size={28} aria-hidden /></span>
            <span>
              <span className="display block text-3xl text-mist">{title}</span>
              <span className="mt-1 block text-fog">{text}</span>
            </span>
            <span className="chip bg-terrace px-3 py-1 text-xs font-bold text-mist">{when}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
