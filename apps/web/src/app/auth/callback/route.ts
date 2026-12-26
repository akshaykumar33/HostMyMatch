import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { APP_URL, completeSignIn } from "@/lib/auth";

export async function GET(req: NextRequest) {
  let next: string;
  try {
    // Rebuild the callback URL on the configured origin so it matches the registered redirect URI.
    next = await completeSignIn(new URL(`${APP_URL}/auth/callback${req.nextUrl.search}`));
  } catch {
    redirect("/account?error=sign-in");
  }
  redirect(next);
}
