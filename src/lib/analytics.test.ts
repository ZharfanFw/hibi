import { describe, expect, it } from "vitest";
import { resolveAnalyticsConfig } from "./analytics";

describe("resolveAnalyticsConfig", () => {
  it("returns null when no provider is configured", () => {
    expect(resolveAnalyticsConfig({})).toBeNull();
    expect(
      resolveAnalyticsConfig({ NEXT_PUBLIC_ANALYTICS_PROVIDER: "" }),
    ).toBeNull();
    expect(
      resolveAnalyticsConfig({ NEXT_PUBLIC_ANALYTICS_PROVIDER: "unknown" }),
    ).toBeNull();
  });

  it("returns null when provider is set but required identifier is missing", () => {
    expect(
      resolveAnalyticsConfig({ NEXT_PUBLIC_ANALYTICS_PROVIDER: "plausible" }),
    ).toBeNull();
    expect(
      resolveAnalyticsConfig({ NEXT_PUBLIC_ANALYTICS_PROVIDER: "umami" }),
    ).toBeNull();
  });

  it("builds Plausible config with default or custom script URL", () => {
    expect(
      resolveAnalyticsConfig({
        NEXT_PUBLIC_ANALYTICS_PROVIDER: "plausible",
        NEXT_PUBLIC_ANALYTICS_DOMAIN: "hibi.app",
      }),
    ).toEqual({
      provider: "plausible",
      src: "https://plausible.io/js/script.js",
      dataAttrs: {
        "data-domain": "hibi.app",
      },
    });

    expect(
      resolveAnalyticsConfig({
        NEXT_PUBLIC_ANALYTICS_PROVIDER: "plausible",
        NEXT_PUBLIC_ANALYTICS_DOMAIN: "hibi.app",
        NEXT_PUBLIC_ANALYTICS_SCRIPT_URL: "https://stats.hibi.app/js/script.js",
      }),
    ).toEqual({
      provider: "plausible",
      src: "https://stats.hibi.app/js/script.js",
      dataAttrs: {
        "data-domain": "hibi.app",
      },
    });
  });

  it("builds Umami config with default or custom script URL", () => {
    expect(
      resolveAnalyticsConfig({
        NEXT_PUBLIC_ANALYTICS_PROVIDER: "umami",
        NEXT_PUBLIC_ANALYTICS_WEBSITE_ID: "abc-123",
      }),
    ).toEqual({
      provider: "umami",
      src: "https://cloud.umami.is/script.js",
      dataAttrs: {
        "data-website-id": "abc-123",
      },
    });
  });
});
