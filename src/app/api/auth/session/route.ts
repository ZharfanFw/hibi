import { NextResponse } from "next/server";
import {
  applySessionCookies,
  clearSessionCookies,
  resolveServerSession,
} from "@/lib/supabase/server-session";

export async function GET() {
  const session = await resolveServerSession();

  if (!session.configured) {
    return NextResponse.json({
      configured: false,
      authenticated: false,
      user: null,
    });
  }

  if (!session.user || !session.accessToken) {
    const res = NextResponse.json({
      configured: true,
      authenticated: false,
      user: null,
    });
    if (session.accessToken === null) {
      clearSessionCookies(res);
    }
    return res;
  }

  const res = NextResponse.json({
    configured: true,
    authenticated: true,
    user: session.user,
  });

  if (session.refreshedTokens) {
    applySessionCookies(res, session.refreshedTokens);
  }

  return res;
}
