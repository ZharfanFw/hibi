import { describe, expect, it } from "vitest";
import {
  buildBilingualAlternates,
  buildPageMetadata,
  buildRobotsConfig,
  buildSitemapEntries,
  getSiteUrl,
} from "./seo";

describe("getSiteUrl", () => {
  it("strips trailing slashes from configured URL", () => {
    expect(getSiteUrl("https://hibi.example.com/")).toBe(
      "https://hibi.example.com",
    );
    expect(getSiteUrl("https://hibi.example.com///")).toBe(
      "https://hibi.example.com",
    );
  });

  it("falls back to default URL when unset or blank", () => {
    expect(getSiteUrl(undefined)).toBe("https://hibi.app");
    expect(getSiteUrl("   ")).toBe("https://hibi.app");
  });
});

describe("buildBilingualAlternates", () => {
  it("builds id, en, and x-default alternates for root and sub-paths", () => {
    expect(buildBilingualAlternates("id", "/")).toEqual({
      canonical: "/id",
      languages: {
        id: "/id",
        en: "/en",
        "x-default": "/id",
      },
    });
    expect(buildBilingualAlternates("en", "/exams/jlpt-n5-mini")).toEqual({
      canonical: "/en/exams/jlpt-n5-mini",
      languages: {
        id: "/id/exams/jlpt-n5-mini",
        en: "/en/exams/jlpt-n5-mini",
        "x-default": "/id/exams/jlpt-n5-mini",
      },
    });
  });
});

describe("buildPageMetadata", () => {
  it("produces Open Graph and bilingual alternates metadata", () => {
    const meta = buildPageMetadata({
      locale: "en",
      title: "Hibi (日々) — Day by day",
      description: "Step-by-step Japanese study.",
      path: "/",
    });

    expect(meta.title).toBe("Hibi (日々) — Day by day");
    expect(meta.description).toBe("Step-by-step Japanese study.");
    expect(meta.alternates?.canonical).toBe("/en");
    expect(meta.alternates?.languages).toEqual({
      id: "/id",
      en: "/en",
      "x-default": "/id",
    });
    expect(meta.openGraph).toMatchObject({
      title: "Hibi (日々) — Day by day",
      description: "Step-by-step Japanese study.",
      type: "website",
      locale: "en_US",
      alternateLocale: ["id_ID"],
      siteName: "Hibi",
      url: "/en",
    });
  });
});

describe("buildSitemapEntries", () => {
  it("includes /id and /en entries for core routes and content collections", () => {
    const entries = buildSitemapEntries("https://hibi.example.com");
    const urls = entries.map((e) => e.url);

    expect(urls).toContain("https://hibi.example.com/id");
    expect(urls).toContain("https://hibi.example.com/en");
    expect(urls).toContain("https://hibi.example.com/id/kana");
    expect(urls).toContain("https://hibi.example.com/en/licenses");
    expect(urls).toContain("https://hibi.example.com/id/exams/jlpt-n5-mini");
    expect(urls).toContain("https://hibi.example.com/en/exams/jft-basic-mini");
    expect(urls).toContain(
      "https://hibi.example.com/id/exams/ssw-food-processing-mini",
    );
    expect(urls).toContain("https://hibi.example.com/id/wrong-answers");
    expect(urls).toContain("https://hibi.example.com/id/n4");
    expect(urls).toContain("https://hibi.example.com/en/n4");
    expect(urls).toContain("https://hibi.example.com/id/learn/n4-s1-u01-potential-form");
    expect(urls).toContain("https://hibi.example.com/id/kanji/naosu");
    expect(urls).toContain("https://hibi.example.com/id/vocab/naosu");
    expect(urls).toContain("https://hibi.example.com/id/bunpou/potential-form");
    expect(urls).toContain("https://hibi.example.com/id/dokkai/s1-u01-baito-memo");
    expect(urls.every((u) => !u.includes("undefined"))).toBe(true);

    const homeId = entries.find((e) => e.url === "https://hibi.example.com/id");
    expect(homeId?.alternates?.languages).toEqual({
      id: "https://hibi.example.com/id",
      en: "https://hibi.example.com/en",
      "x-default": "https://hibi.example.com/id",
    });
  });
});

describe("buildRobotsConfig", () => {
  it("allows indexing and points to sitemap.xml", () => {
    expect(buildRobotsConfig("https://hibi.example.com")).toEqual({
      rules: {
        userAgent: "*",
        allow: "/",
      },
      sitemap: "https://hibi.example.com/sitemap.xml",
    });
  });
});
