import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { beginSignIn, safeNext } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const url = await beginSignIn(safeNext(req.nextUrl.searchParams.get("next")));
  redirect(url.href);
}
