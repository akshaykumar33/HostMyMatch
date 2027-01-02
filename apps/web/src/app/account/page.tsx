import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { can, canGrant, isRole, type Role } from "@hostmymatch/authorization";
import { ApiError, api, getSession, hasExpiredSession, safeNext, SIGN_IN_READY } from "@/lib/auth";
import { FORMATS, type Format } from "@/lib/tournaments";
import { CreateOrgForm, InviteForm } from "./forms";

export const metadata: Metadata = { title: "Account" };

type Me = { user: { id: string; email: string; name: string }; organizations: { id: string; name: string; slug: string; role: Role }[] };
type OrgTournament = { id: string; name: string; game: string; format: Format };
type Member = { id: string; name: string; email: string; role: Role };

export default function AccountPage(props: PageProps<"/account">) {
  return (
    <div>
      <div className="mx-auto max-w-5xl px-4 pb-16 pt-14 sm:px-8">
      <Suspense fallback={<p className="text-ink-3">Loading your account…</p>}>
        <Account searchParams={props.searchParams} />
      </Suspense>
      </div>
    </div>
  );
}

/** New accounts wait here until the address is confirmed, because invitations are sent to addresses. */
function ConfirmEmail({ email }: { email: string }) {
  return (
    <section className="mx-auto max-w-lg py-16 text-center">
      <h1 className="headline text-4xl sm:text-5xl">Confirm your email</h1>
      <p className="mt-4 text-ink-2">We need to know that <b className="break-words text-ink">{email}</b> is yours. Open the link in the message you were sent, then come back here. Check your spam folder if you cannot see it.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {/* A plain link: this asks the sign-in service for a fresh answer. */}
        <a href="/auth/refresh?next=/account" className="btn btn-lg btn-accent">I have confirmed it</a>
        <form action="/auth/logout" method="post"><button className="btn btn-lg btn-quiet">Sign out</button></form>
      </div>
    </section>
  );
}

async function Account({ searchParams }: { searchParams: PageProps<"/account">["searchParams"] }) {
  const params = await searchParams;
  const session = await getSession();
  const next = typeof params.next === "string" ? safeNext(params.next) : "/account";
  if (!session && !SIGN_IN_READY) {
    return (
      <section className="mx-auto max-w-lg py-16 text-center">
        <h1 className="headline text-4xl sm:text-5xl">Accounts are not open yet</h1>
        <p className="mt-4 text-ink-2">This public copy has no sign-in. You can still run tournaments on this device, and look round the host dashboard with example clubs.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3"><Link href="/host" className="btn btn-lg btn-accent">See the host dashboard</Link><Link href="/tournaments/new" className="btn btn-lg btn-quiet">Create a tournament</Link></div>
      </section>
    );
  }
  if (!session) {
    if (await hasExpiredSession()) redirect("/auth/refresh?next=/account");
    return (
      <section className="mx-auto max-w-lg py-16 text-center">
        <h1 className="headline text-4xl sm:text-5xl">Sign in</h1>
        <p className="mt-3 text-ink-2">Create an organization, invite your co-organizers and scorers, and keep tournaments safe in your account.</p>
        {params.error && <p role="alert" className="mt-4 font-semibold text-danger">Sign-in did not complete. Please try again.</p>}
        {/* A plain link: fetching this address early would replace the one-time sign-in cookie. */}
        <a href={`/auth/login?next=${encodeURIComponent(next)}`} className="chip mt-8 inline-flex h-12 items-center bg-accent px-8 font-bold text-accent-ink">Sign in or create an account</a>
        <p className="mt-4 text-sm text-ink-3">A separate sign-in service handles your password. HostMyMatch never sees it.</p>
      </section>
    );
  }

  let me: Me;
  try {
    me = await api<Me>("/me");
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) redirect("/auth/refresh?next=/account");
    if (e instanceof ApiError && e.status === 403) return <ConfirmEmail email={session.email} />;
    return <p role="alert" className="font-semibold text-danger">The HostMyMatch API is not reachable. Start it with: pnpm --filter @hostmymatch/core-api start</p>;
  }

  const [members, tournaments] = await Promise.all([
    Promise.all(me.organizations.map((o) => (can(o.role, "member.list") ? api<Member[]>(`/orgs/${o.id}/members`).catch(() => []) : Promise.resolve([])))),
    Promise.all(me.organizations.map((o) => (can(o.role, "tournament.read") ? api<OrgTournament[]>(`/orgs/${o.id}/tournaments`).catch(() => null) : Promise.resolve([])))),
  ]);

  return (
    <div className="grid gap-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="headline text-4xl sm:text-5xl">Account</h1>
          <p className="mt-1 text-ink-2">Signed in as <b className="text-ink">{me.user.name}</b> ({me.user.email})</p>
        </div>
        <form action="/auth/logout" method="post">
          <button className="h-10 rounded-md border border-line-strong px-4 text-sm font-semibold hover:border-danger">Sign out</button>
        </form>
      </header>

      <section aria-labelledby="orgs" className="grid gap-4">
        <h2 id="orgs" className="headline text-3xl">Your organizations</h2>
        {me.organizations.length === 0 ? (
          <p className="text-ink-2">You are not in an organization yet. Create one below, or open an invitation link someone sent you.</p>
        ) : (
          me.organizations.map((o, i) => (
            <article key={o.id} className="rounded-card border border-line bg-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-xl font-semibold"><Link href={`/host/${o.id}`} className="underline-offset-4 hover:underline">{o.name}</Link></h3>
                <span className="rounded bg-surface-3 px-2 py-0.5 text-xs font-semibold capitalize text-ink-2">{o.role}</span>
              </div>
              {tournaments[i] === null && <p role="alert" className="mt-4 text-sm font-semibold text-danger">This club&apos;s tournaments could not be loaded.</p>}
              {!!tournaments[i]?.length && (
                <>
                  <h4 className="mt-4 text-sm font-semibold text-ink-2">Tournaments</h4>
                  <ul className="mt-2 divide-y divide-line border-y border-line text-sm">
                    {tournaments[i].map((t) => (
                      <li key={t.id} className="flex flex-wrap items-center justify-between gap-2">
                        <Link href={`/host/${o.id}/${t.id}`} className="inline-flex min-h-11 items-center font-semibold text-accent-text underline-offset-4 hover:underline">{t.name}</Link>
                        <span className="text-ink-2">{[t.game, FORMATS.find((f) => f.id === t.format)?.name].filter(Boolean).join(", ")}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {members[i]!.length > 0 && <h4 className="mt-5 text-sm font-semibold text-ink-2">People</h4>}
              {members[i]!.length > 0 && (
                <ul className="mt-2 divide-y divide-line border-y border-line text-sm">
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

      <section aria-labelledby="new-org" className="rounded-card border border-line bg-surface p-5">
        <h2 id="new-org" className="display mb-4 text-3xl font-black">Create an organization</h2>
        <CreateOrgForm />
      </section>
    </div>
  );
}
