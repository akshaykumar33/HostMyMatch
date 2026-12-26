import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { refreshSession, safeNext } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const next = safeNext(req.nextUrl.searchParams.get("next"));
  const ok = await refreshSession();
  redirect(ok ? next : `/auth/login?next=${encodeURIComponent(next)}`);
}
