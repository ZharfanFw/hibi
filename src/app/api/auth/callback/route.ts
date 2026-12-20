import { NextRequest, NextResponse } from "next/server";
import { getSupabaseConfig, sanitizeRedirectPath } from "@/lib/supabase/config";
import {
  SUPABASE_COOKIES,
  getAuthCookieOptions,
} from "@/lib/supabase/auth-cookies";
import {
  applySessionCookies,
  type SupabaseTokenResponse,
} from "@/lib/supabase/server-session";

export async function GET(request: NextRequest) {
  const config = getSupabaseConfig();
  const nextCookie = request.cookies.get(SUPABASE_COOKIES.nextPath)?.value;
  const nextParam = request.nextUrl.searchParams.get("next");
  const nextPath = sanitizeRedirectPath(nextParam ?? nextCookie, "/id/learn");

  const redirectTo = (params?: Record<string, string>) => {
    const target = new URL(nextPath, request.url);
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        target.searchParams.set(k, v);
      }
    }
    const response = NextResponse.redirect(target);
    const expired = getAuthCookieOptions(0);
    response.cookies.set(SUPABASE_COOKIES.pkceVerifier, "", expired);
    response.cookies.set(SUPABASE_COOKIES.nextPath, "", expired);
    return response;
  };

  if (!config) {
    return redirectTo({ auth: "unconfigured" });
  }

  const code = request.nextUrl.searchParams.get("code");
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const otpType = request.nextUrl.searchParams.get("type") ?? "email";
  const verifier = request.cookies.get(SUPABASE_COOKIES.pkceVerifier)?.value;

  try {
    let tokenRes: Response | null = null;

    if (code && verifier) {
      tokenRes = await fetch(`${config.url}/auth/v1/token?grant_type=pkce`, {
        method: "POST",
        headers: {
          apikey: config.anonKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          auth_code: code,
          code_verifier: verifier,
        }),
        cache: "no-store",
      });
    } else if (tokenHash) {
      tokenRes = await fetch(`${config.url}/auth/v1/verify`, {
        method: "POST",
        headers: {
          apikey: config.anonKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token_hash: tokenHash,
          type: otpType,
        }),
        cache: "no-store",
      });
    } else {
      return redirectTo({ auth: "error" });
    }

    if (!tokenRes.ok) {
      return redirectTo({ auth: "error" });
    }

    const tokens = (await tokenRes.json()) as SupabaseTokenResponse;
    if (!tokens.access_token) {
      return redirectTo({ auth: "error" });
    }

    const response = redirectTo({ auth: "ok" });
    applySessionCookies(response, tokens);
    return response;
  } catch {
    return redirectTo({ auth: "error" });
  }
}
