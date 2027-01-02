"use server";

import { redirect } from "next/navigation";
import { ApiError, api } from "@/lib/auth";

export async function acceptInvitation(form: FormData) {
  const token = String(form.get("token") ?? "");
  try {
    await api("/invitations/accept", { method: "POST", body: { token } });
  } catch (e) {
    const status = e instanceof ApiError ? e.status : 0;
    const reason = status === 404 ? "invalid" : status === 403 ? "unconfirmed" : "failed";
    redirect(`/invite?token=${encodeURIComponent(token)}&error=${reason}`);
  }
  redirect("/account");
}
