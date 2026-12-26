import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, MapPin, Wallet } from "lucide-react";
import { Speedline } from "@/components/brand";

export const metadata: Metadata = { title: "Venues" };

export default function VenuesPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Speedline className="h-2.5 w-20" />
      <h1 className="display mt-5 text-5xl sm:text-6xl">Venues</h1>
      <p className="mt-3 max-w-[52ch] text-mist">
        Venue booking arrives in release R6. Here is what it will do, so you know what to expect.
      </p>
      <ul className="mt-10 grid gap-4 sm:grid-cols-3">
        {[
          { icon: MapPin, title: "Find a venue", text: "Turfs, courts and halls near you, with sports, surfaces and photos." },
          { icon: CalendarClock, title: "Book a slot", text: "Live availability; book and host your match or event in one flow." },
          { icon: Wallet, title: "Split the cost", text: "Everyone in the match pays their share." },
        ].map(({ icon: Icon, title, text }) => (
          <li key={title} className="card p-6">
            <Icon size={24} className="text-volt" aria-hidden />
            <h2 className="mt-4 text-lg font-semibold">{title}</h2>
            <p className="mt-1 text-sm text-mist">{text}</p>
          </li>
        ))}
      </ul>
      <div className="mt-10 rounded-xl border border-dashed border-line-strong p-6">
        <p className="font-semibold">Run a venue?</p>
        <p className="mt-1 text-mist">Meanwhile you can already host tournaments at your venue.</p>
        <Link href="/tournaments/new" className="chip mt-4 inline-flex h-11 items-center bg-volt px-6 text-sm font-bold text-night">Host a tournament</Link>
      </div>
    </div>
  );
}
