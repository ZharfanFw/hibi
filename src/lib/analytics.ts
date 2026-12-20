export type AnalyticsProvider = "plausible" | "umami";

export interface AnalyticsConfig {
  provider: AnalyticsProvider;
  src: string;
  dataAttrs: Record<string, string>;
}

export interface AnalyticsEnv {
  NEXT_PUBLIC_ANALYTICS_PROVIDER?: string;
  NEXT_PUBLIC_ANALYTICS_DOMAIN?: string;
  NEXT_PUBLIC_ANALYTICS_WEBSITE_ID?: string;
  NEXT_PUBLIC_ANALYTICS_SCRIPT_URL?: string;
}

const DEFAULT_SCRIPT_URLS: Record<AnalyticsProvider, string> = {
  plausible: "https://plausible.io/js/script.js",
  umami: "https://cloud.umami.is/script.js",
};

export function resolveAnalyticsConfig(
  env: AnalyticsEnv,
): AnalyticsConfig | null {
  const providerRaw = (env.NEXT_PUBLIC_ANALYTICS_PROVIDER ?? "")
    .trim()
    .toLowerCase();
  const customScriptUrl = (env.NEXT_PUBLIC_ANALYTICS_SCRIPT_URL ?? "").trim();

  if (providerRaw === "plausible") {
    const domain = (env.NEXT_PUBLIC_ANALYTICS_DOMAIN ?? "").trim();
    if (!domain) return null;
    return {
      provider: "plausible",
      src: customScriptUrl || DEFAULT_SCRIPT_URLS.plausible,
      dataAttrs: {
        "data-domain": domain,
      },
    };
  }

  if (providerRaw === "umami") {
    const websiteId = (env.NEXT_PUBLIC_ANALYTICS_WEBSITE_ID ?? "").trim();
    if (!websiteId) return null;
    return {
      provider: "umami",
      src: customScriptUrl || DEFAULT_SCRIPT_URLS.umami,
      dataAttrs: {
        "data-website-id": websiteId,
      },
    };
  }

  return null;
}
