"use client";

import { useActionState } from "react";
import { createOrganization, inviteMember, type FormState } from "./actions";

const field = "h-11 w-full rounded-md border border-line-strong bg-surface-2 px-3 text-ink outline-none focus:border-accent-text";

function Feedback({ state }: { state: FormState }) {
  if (!state) return null;
  return (
    <div aria-live="polite" className="text-sm">
      {state.error && <p className="font-semibold text-danger">{state.error}</p>}
      {state.ok && <p className="text-win">{state.ok}</p>}
      {state.link && (
        <input readOnly value={state.link} onFocus={(e) => e.currentTarget.select()} aria-label="Invitation link"
          className="mt-2 w-full rounded-md border border-line-strong bg-surface-3 px-3 py-2 font-mono text-xs text-ink" />
      )}
    </div>
  );
}

export function CreateOrgForm() {
  const [state, action, pending] = useActionState(createOrganization, null);
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
      <label className="grid gap-1.5 text-sm font-semibold">Organization name<input name="name" className={field} placeholder="Riverdale College" /></label>
      <label className="grid gap-1.5 text-sm font-semibold">Address<input name="slug" className={field} placeholder="riverdale-college" /></label>
      <button disabled={pending} className="chip h-11 bg-accent px-6 text-sm font-bold text-accent-ink disabled:opacity-60">
        {pending ? "Creating…" : "Create organization"}
      </button>
      <div className="sm:col-span-3"><Feedback state={state} /></div>
    </form>
  );
}

export function InviteForm({ org, roles }: { org: string; roles: string[] }) {
  const [state, action, pending] = useActionState(inviteMember, null);
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
      <input type="hidden" name="org" value={org} />
      <label className="grid gap-1.5 text-sm font-semibold">Invite by email<input name="email" type="email" className={field} placeholder="scorer@example.com" /></label>
      <label className="grid gap-1.5 text-sm font-semibold">Role
        <select name="role" className={field} defaultValue="scorer">{roles.map((r) => <option key={r} value={r}>{r}</option>)}</select>
      </label>
      <button disabled={pending} className="h-11 rounded-md border border-line-strong px-5 text-sm font-semibold hover:border-accent-text disabled:opacity-60">
        {pending ? "Inviting…" : "Create invite link"}
      </button>
      <div className="sm:col-span-3"><Feedback state={state} /></div>
    </form>
  );
}
