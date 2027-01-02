import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { beginSignIn, safeNext, SIGN_IN_READY } from "@/lib/auth";

export async function GET(req: NextRequest) {
  if (!SIGN_IN_READY) redirect("/account");
  // Each call replaces the one-time sign-in cookie, so only a real visit may start one.
  if (req.headers.has("rsc") || req.headers.has("next-router-prefetch")) return new Response(null, { status: 204 });
  const url = await beginSignIn(safeNext(req.nextUrl.searchParams.get("next")));
  redirect(url.href);
}
