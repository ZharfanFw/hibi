import { NextRequest, NextResponse } from "next/server";
import {
  getSiteUrl,
  getSupabaseConfig,
  sanitizeRedirectPath,
} from "@/lib/supabase/config";
import {
  SUPABASE_COOKIES,
  createPkcePair,
  getAuthCookieOptions,
} from "@/lib/supabase/auth-cookies";

export async function GET(request: NextRequest) {
  const config = getSupabaseConfig();
  const nextPath = sanitizeRedirectPath(
    request.nextUrl.searchParams.get("next"),
    "/id/learn",
  );

  if (!config) {
    const fallbackUrl = new URL(nextPath, request.url);
    fallbackUrl.searchParams.set("auth", "unconfigured");
    return NextResponse.redirect(fallbackUrl);
  }

  const { verifier, challenge } = await createPkcePair();
  const siteUrl = getSiteUrl(request.nextUrl.origin);
  const callbackUrl = `${siteUrl}/api/auth/callback`;

  const authorizeUrl = new URL(`${config.url}/auth/v1/authorize`);
  authorizeUrl.searchParams.set("provider", "google");
  authorizeUrl.searchParams.set("redirect_to", callbackUrl);
  authorizeUrl.searchParams.set("code_challenge", challenge);
  authorizeUrl.searchParams.set("code_challenge_method", "S256");

  const response = NextResponse.redirect(authorizeUrl);
  response.cookies.set(
    SUPABASE_COOKIES.pkceVerifier,
    verifier,
    getAuthCookieOptions(600),
  );
  response.cookies.set(
    SUPABASE_COOKIES.nextPath,
    nextPath,
    getAuthCookieOptions(600),
  );
  return response;
}
