import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { getSupabaseConfig, type SupabaseConfig } from "./config";
import {
  SUPABASE_COOKIES,
  getAuthCookieOptions,
  isJwtExpired,
  parseAuthUserFromJwt,
  type AuthUserInfo,
} from "./auth-cookies";

export interface SupabaseTokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  user?: { id: string; email?: string };
}

export function applySessionCookies(
  response: NextResponse,
  tokens: SupabaseTokenResponse,
) {
  const accessMaxAge = Math.max(60, Math.min(tokens.expires_in ?? 3600, 60 * 60 * 24));
  response.cookies.set(
    SUPABASE_COOKIES.accessToken,
    tokens.access_token,
    getAuthCookieOptions(accessMaxAge),
  );
  if (tokens.refresh_token) {
    response.cookies.set(
      SUPABASE_COOKIES.refreshToken,
      tokens.refresh_token,
      getAuthCookieOptions(60 * 60 * 24 * 30),
    );
  }
}

export function clearSessionCookies(response: NextResponse) {
  const expired = getAuthCookieOptions(0);
  response.cookies.set(SUPABASE_COOKIES.accessToken, "", expired);
  response.cookies.set(SUPABASE_COOKIES.refreshToken, "", expired);
  response.cookies.set(SUPABASE_COOKIES.pkceVerifier, "", expired);
  response.cookies.set(SUPABASE_COOKIES.nextPath, "", expired);
}

export async function refreshSupabaseSession(
  config: SupabaseConfig,
  refreshToken: string,
): Promise<SupabaseTokenResponse | null> {
  try {
    const res = await fetch(`${config.url}/auth/v1/token?grant_type=refresh_token`, {
      method: "POST",
      headers: {
        apikey: config.anonKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as SupabaseTokenResponse;
    if (!data.access_token) return null;
    return data;
  } catch {
    return null;
  }
}

export async function resolveServerSession(): Promise<{
  configured: boolean;
  config: SupabaseConfig | null;
  accessToken: string | null;
  refreshedTokens: SupabaseTokenResponse | null;
  user: AuthUserInfo | null;
}> {
  const config = getSupabaseConfig();
  if (!config) {
    return {
      configured: false,
      config: null,
      accessToken: null,
      refreshedTokens: null,
      user: null,
    };
  }

  const cookieStore = await cookies();
  const accessToken = cookieStore.get(SUPABASE_COOKIES.accessToken)?.value ?? null;
  const refreshToken = cookieStore.get(SUPABASE_COOKIES.refreshToken)?.value ?? null;

  if (accessToken && !isJwtExpired(accessToken)) {
    const user = parseAuthUserFromJwt(accessToken);
    if (user) {
      return {
        configured: true,
        config,
        accessToken,
        refreshedTokens: null,
        user,
      };
    }
  }

  if (refreshToken) {
    const refreshed = await refreshSupabaseSession(config, refreshToken);
    if (refreshed?.access_token) {
      const user =
        refreshed.user?.id
          ? {
              id: refreshed.user.id,
              ...(refreshed.user.email ? { email: refreshed.user.email } : {}),
            }
          : parseAuthUserFromJwt(refreshed.access_token);
      if (user) {
        return {
          configured: true,
          config,
          accessToken: refreshed.access_token,
          refreshedTokens: refreshed,
          user,
        };
      }
    }
  }

  return {
    configured: true,
    config,
    accessToken: null,
    refreshedTokens: null,
    user: null,
  };
}
