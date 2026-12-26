import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { can, canGrant, isRole, type Role } from "@hostmymatch/authorization";
import { ApiError, api, getSession, hasExpiredSession } from "@/lib/auth";
import { Photo } from "@/components/photo";
import { CreateOrgForm, InviteForm } from "./forms";

export const metadata: Metadata = { title: "Account" };

type Me = { user: { id: string; email: string; name: string }; organizations: { id: string; name: string; slug: string; role: Role }[] };
type Member = { id: string; name: string; email: string; role: Role };

export default function AccountPage(props: PageProps<"/account">) {
  return (
    <div className="relative isolate">
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-80 overflow-hidden"><Photo photo="tennis" fade="bottom" /></div>
      <div className="mx-auto max-w-5xl px-4 pb-16 pt-14 sm:px-8">
      <Suspense fallback={<p className="text-ink-3">Loading your account…</p>}>
        <Account searchParams={props.searchParams} />
      </Suspense>
      </div>
    </div>
  );
}

async function Account({ searchParams }: { searchParams: PageProps<"/account">["searchParams"] }) {
  const params = await searchParams;
  const session = await getSession();
  if (!session) {
    if (await hasExpiredSession()) redirect("/auth/refresh?next=/account");
    return (
      <section className="mx-auto max-w-lg py-16 text-center">
        <h1 className="headline text-6xl text-white sm:text-7xl">Sign in</h1>
        <p className="mt-3 text-ink-2">Create an organization, invite your co-organizers and scorers, and keep tournaments safe in your account.</p>
        {params.error && <p role="alert" className="mt-4 font-semibold text-attention">Sign-in did not complete. Please try again.</p>}
        <Link href="/auth/login?next=/account" className="chip mt-8 inline-flex h-12 items-center bg-volt px-8 font-bold text-night">Sign in or create an account</Link>
        <p className="mt-4 text-sm text-ink-3">Sign-in is handled by Keycloak. HostMyMatch never sees your password.</p>
      </section>
    );
  }

  let me: Me;
  try {
    me = await api<Me>("/me");
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) redirect("/auth/refresh?next=/account");
    return <p role="alert" className="font-semibold text-attention">The HostMyMatch API is not reachable. Start it with: pnpm --filter @hostmymatch/core-api start</p>;
  }

  const members = await Promise.all(
    me.organizations.map((o) => (can(o.role, "member.list") ? api<Member[]>(`/orgs/${o.id}/members`).catch(() => []) : Promise.resolve([]))),
  );

  return (
    <div className="grid gap-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="headline text-6xl text-white sm:text-7xl">Account</h1>
          <p className="mt-1 text-ink-2">Signed in as <b className="text-ink">{me.user.name}</b> ({me.user.email})</p>
        </div>
        <form action="/auth/logout" method="post">
          <button className="h-10 rounded-md border border-line-strong px-4 text-sm font-semibold hover:border-attention">Sign out</button>
        </form>
      </header>

      <section aria-labelledby="orgs" className="grid gap-4">
        <h2 id="orgs" className="headline text-4xl">Your organizations</h2>
        {me.organizations.length === 0 ? (
          <p className="text-ink-2">You are not in an organization yet. Create one below, or open an invitation link someone sent you.</p>
        ) : (
          me.organizations.map((o, i) => (
            <article key={o.id} className="rounded-lg border border-line bg-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-xl font-semibold">{o.name}</h3>
                <span className="rounded bg-surface-3 px-2 py-0.5 text-xs font-semibold capitalize text-ink-2">{o.role}</span>
              </div>
              {members[i]!.length > 0 && (
                <ul className="mt-4 divide-y divide-line border-y border-line text-sm">
                  {members[i]!.map((m) => (
                    <li key={m.id} className="flex flex-wrap justify-between gap-2 py-2">
                      <span>{m.name} <span className="text-ink-3">{m.email}</span></span>
                      <span className="capitalize text-ink-2">{m.role}</span>
                    </li>
                  ))}
                </ul>
              )}
              {isRole(o.role) && can(o.role, "invite.create") && (
                <div className="mt-5"><InviteForm org={o.id} roles={(["admin", "organizer", "scorer"] as Role[]).filter((r) => canGrant(o.role, r))} /></div>
              )}
            </article>
          ))
        )}
      </section>

      <section aria-labelledby="new-org" className="rounded-lg border border-line bg-surface p-5">
        <h2 id="new-org" className="display mb-4 text-3xl font-black">Create an organization</h2>
        <CreateOrgForm />
      </section>
    </div>
  );
}
