import type { Metadata } from "next";
import { Suspense } from "react";
import { getSession } from "@/lib/auth";
import { acceptInvitation } from "./actions";

export const metadata: Metadata = { title: "Join an organization" };

export default function InvitePage(props: PageProps<"/invite">) {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <Suspense fallback={<p className="text-ink-3">Loading…</p>}>
        <Invite searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function Invite({ searchParams }: { searchParams: PageProps<"/invite">["searchParams"] }) {
  const { token, error } = await searchParams;
  const t = typeof token === "string" ? token : "";
  if (!t) return <p className="text-ink-2">This invitation link is incomplete. Ask for a new one.</p>;
  const session = await getSession();
  return (
    <section>
      <h1 className="display text-5xl font-black">You are invited</h1>
      <p className="mt-3 text-ink-2">Someone invited you to help run their tournaments on HostMyMatch.</p>
      {error === "invalid" && (
        <p role="alert" className="mt-4 font-semibold text-danger">
          This invitation is invalid, already used, expired, or was sent to a different email than the one you signed in with.
        </p>
      )}
      {error === "unconfirmed" && (
        <p role="alert" className="mt-4 font-semibold text-danger">
          Confirm your email address first. Open the link in the message you were sent, then <a href={`/auth/refresh?next=${encodeURIComponent(`/invite?token=${t}`)}`} className="underline underline-offset-4">check again</a>.
        </p>
      )}
      {error === "failed" && <p role="alert" className="mt-4 font-semibold text-danger">That did not work. Your invitation is still good, so please try again in a moment.</p>}
      {session ? (
        <form action={acceptInvitation} className="mt-8">
          <input type="hidden" name="token" value={t} />
          <p className="mb-4 text-sm text-ink-3">Signed in as {session.email}</p>
          <button className="chip h-12 bg-accent px-8 font-bold text-accent-ink">Join the organization</button>
        </form>
      ) : (
        <a href={`/auth/login?next=${encodeURIComponent(`/invite?token=${t}`)}`} className="chip mt-8 inline-flex h-12 items-center bg-accent px-8 font-bold text-accent-ink">
          Sign in to accept
        </a>
      )}
    </section>
  );
}
