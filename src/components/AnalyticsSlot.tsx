import Script from "next/script";
import { resolveAnalyticsConfig } from "@/lib/analytics";

export function AnalyticsSlot() {
  const config = resolveAnalyticsConfig({
    NEXT_PUBLIC_ANALYTICS_PROVIDER: process.env.NEXT_PUBLIC_ANALYTICS_PROVIDER,
    NEXT_PUBLIC_ANALYTICS_DOMAIN: process.env.NEXT_PUBLIC_ANALYTICS_DOMAIN,
    NEXT_PUBLIC_ANALYTICS_WEBSITE_ID:
      process.env.NEXT_PUBLIC_ANALYTICS_WEBSITE_ID,
    NEXT_PUBLIC_ANALYTICS_SCRIPT_URL:
      process.env.NEXT_PUBLIC_ANALYTICS_SCRIPT_URL,
  });

  if (!config) {
    return null;
  }

  return (
    <Script
      src={config.src}
      strategy="afterInteractive"
      {...config.dataAttrs}
    />
  );
}
