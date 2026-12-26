import { redirect } from "next/navigation";
import { endSession } from "@/lib/auth";

// POST only, so a link or image on another site cannot sign people out.
export async function POST() {
  redirect(await endSession());
}
