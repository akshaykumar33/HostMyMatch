"use server";

import { revalidatePath } from "next/cache";
import { APP_URL, ApiError, api } from "@/lib/auth";

export type FormState = { ok?: string; error?: string; link?: string } | null;

const message = (e: unknown) => (e instanceof ApiError ? e.message : "Something went wrong. Try again.");

export async function createOrganization(_: FormState, form: FormData): Promise<FormState> {
  const name = String(form.get("name") ?? "").trim();
  const slug = String(form.get("slug") ?? "").trim().toLowerCase();
  if (!name) return { error: "Give the organization a name." };
  if (!/^[a-z0-9](?:[a-z0-9-]{0,48}[a-z0-9])?$/.test(slug)) return { error: "The address uses lowercase letters, digits and dashes, like riverdale-college." };
  try {
    await api("/orgs", { method: "POST", body: { name, slug } });
  } catch (e) {
    return { error: message(e) };
  }
  revalidatePath("/account");
  return { ok: `Created ${name}. You are its owner.` };
}

export async function inviteMember(_: FormState, form: FormData): Promise<FormState> {
  const org = String(form.get("org") ?? "");
  const email = String(form.get("email") ?? "").trim();
  const role = String(form.get("role") ?? "scorer");
  if (!email.includes("@")) return { error: "Enter the email address of the person you are inviting." };
  try {
    const r = await api<{ token: string }>(`/orgs/${org}/invitations`, { method: "POST", body: { email, role } });
    return { ok: `Invitation for ${email} as ${role}. Send them this link; it works once, for 7 days.`, link: `${APP_URL}/invite?token=${encodeURIComponent(r.token)}` };
  } catch (e) {
    return { error: message(e) };
  }
}
