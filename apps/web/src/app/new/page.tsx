import { redirect } from "next/navigation";

// The old single-format prototype; every format now lives under /tournaments/new.
export default function LegacyNewPage() {
  redirect("/tournaments/new");
}
