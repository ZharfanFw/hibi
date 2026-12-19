import { describe, expect, it } from "vitest";
import {
  isLocale,
  resolveBilingual,
  switchLocalePath,
} from "./i18n";

describe("bilingual resolver", () => {
  it("returns Indonesian text without fallback when locale is id", () => {
    const result = resolveBilingual({ id: "Makan", en: "To eat" }, "id");
    expect(result).toEqual({ text: "Makan", isFallback: false });
  });

  it("returns English text without fallback when en translation exists", () => {
    const result = resolveBilingual({ id: "Makan", en: "To eat" }, "en");
    expect(result).toEqual({ text: "To eat", isFallback: false });
  });

  it("falls back to Indonesian with isFallback=true when en is missing or blank", () => {
    expect(resolveBilingual({ id: "Minum" }, "en")).toEqual({
      text: "Minum",
      isFallback: true,
    });
    expect(resolveBilingual({ id: "Minum", en: "   " }, "en")).toEqual({
      text: "Minum",
      isFallback: true,
    });
  });
});

describe("locale guards and path switching", () => {
  it("recognizes only id and en as supported locales", () => {
    expect(isLocale("id")).toBe(true);
    expect(isLocale("en")).toBe(true);
    expect(isLocale("ja")).toBe(false);
    expect(isLocale("")).toBe(false);
  });

  it("switches locale prefix while preserving the current sub-path", () => {
    expect(switchLocalePath("/id", "en")).toBe("/en");
    expect(switchLocalePath("/id/licenses", "en")).toBe("/en/licenses");
    expect(switchLocalePath("/en/licenses/", "id")).toBe("/id/licenses/");
    expect(switchLocalePath("/licenses", "en")).toBe("/en/licenses");
    expect(switchLocalePath("/", "id")).toBe("/id");
  });
});
