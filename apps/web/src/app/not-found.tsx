import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "Not found" };

export default function NotFound() {
  return (
    <PageHero photo="shuttles" title="Out of bounds" lead="This page could not be found. It may have moved, or you may not have access to it.">
      <Link href="/" className="btn btn-lg btn-field">Go home</Link>
      <Link href="/explore" className="btn btn-lg btn-field-quiet">Explore tournaments</Link>
    </PageHero>
  );
}
