import { NextResponse } from "next/server";
import {
  clearSessionCookies,
  resolveServerSession,
} from "@/lib/supabase/server-session";

export async function POST() {
  const session = await resolveServerSession();

  if (session.config && session.accessToken) {
    try {
      await fetch(`${session.config.url}/auth/v1/logout`, {
        method: "POST",
        headers: {
          apikey: session.config.anonKey,
          Authorization: `Bearer ${session.accessToken}`,
        },
        cache: "no-store",
      });
    } catch {
      // Best-effort revocation; cookies are still cleared below.
    }
  }

  const response = NextResponse.json({ ok: true });
  clearSessionCookies(response);
  return response;
}
