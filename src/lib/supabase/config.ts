export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

type EnvRecord = Readonly<Record<string, string | undefined>>;

export function getSupabaseConfig(
  env: EnvRecord = process.env,
): SupabaseConfig | null {
  const rawUrl = env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const rawAnonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!rawUrl || !rawAnonKey) {
    return null;
  }

  const normalizedUrl = rawUrl.replace(/\/+$/, "");
  if (!normalizedUrl) {
    return null;
  }

  return {
    url: normalizedUrl,
    anonKey: rawAnonKey,
  };
}

export function isSupabaseConfigured(env: EnvRecord = process.env): boolean {
  return getSupabaseConfig(env) !== null;
}

export function getSiteUrl(
  fallbackOrigin: string,
  env: EnvRecord = process.env,
): string {
  const configured = env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  return fallbackOrigin.replace(/\/+$/, "");
}

export function sanitizeRedirectPath(
  raw: string | null | undefined,
  fallback = "/id/learn",
): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback;
  }
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    return fallback;
  }
  return trimmed;
}
