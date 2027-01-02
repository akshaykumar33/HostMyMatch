import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDots, MapPin, Wallet } from "@phosphor-icons/react/dist/ssr";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "Venues" };

export default function VenuesPage() {
  return (
    <>
    <PageHero photo="basketball" title="Venues" lead="You cannot book a venue here yet. This is what booking will do." />
    <div className="mx-auto max-w-5xl px-4 pb-16 sm:px-6">
      <ul className="mt-10 grid gap-4 sm:grid-cols-3">
        {[
          { icon: MapPin, title: "Find a venue", text: "Turfs, courts and halls near you, with sports, surfaces and photos." },
          { icon: CalendarDots, title: "Book a slot", text: "Live availability; book and host your match or event in one flow." },
          { icon: Wallet, title: "Split the cost", text: "Everyone in the match pays their share." },
        ].map(({ icon: Icon, title, text }) => (
          <li key={title} className="card p-6">
            <Icon weight="duotone" size={28} className="text-accent-text" aria-hidden />
            <h2 className="mt-4 text-lg font-semibold">{title}</h2>
            <p className="mt-1 text-sm text-ink-2">{text}</p>
          </li>
        ))}
      </ul>
      <div className="mt-10 rounded-xl border border-dashed border-line-strong p-6">
        <p className="font-semibold">Run a venue?</p>
        <p className="mt-1 text-ink-2">Meanwhile you can already host tournaments at your venue.</p>
        <Link href="/tournaments/new" className="chip mt-4 inline-flex h-11 items-center bg-accent px-6 text-sm font-bold text-accent-ink">Host a tournament</Link>
      </div>
    </div>
    </>
  );
}
