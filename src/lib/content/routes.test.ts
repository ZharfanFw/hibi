import { describe, expect, it } from "vitest";
import { resolveContentHref } from "./routes";

describe("resolveContentHref", () => {
  it("resolves n5, n4, and n3 content prefixes uniformly", () => {
    expect(resolveContentHref("vocab-n5-mizu", "id")).toBe("/id/vocab/mizu");
    expect(resolveContentHref("vocab-n4-kiku", "en")).toBe("/en/vocab/kiku");
    expect(resolveContentHref("kanji-n3-shoku", "id")).toBe("/id/kanji/shoku");
    expect(resolveContentHref("grammar-n4-tara", "id")).toBe("/id/bunpou/tara");
    expect(resolveContentHref("dokkai-n3-article", "en")).toBe("/en/dokkai/article");
  });

  it("resolves canonical stage/unit IDs and legacy unit IDs", () => {
    expect(resolveContentHref("n5-s0-u01-sounds-rhythm", "id")).toBe(
      "/id/learn/sounds-rhythm",
    );
    expect(resolveContentHref("n5-s0-r01-script-check", "en")).toBe(
      "/en/learn/script-check",
    );
    expect(resolveContentHref("n4-s1-u02-keigo-basics", "id")).toBe(
      "/id/learn/keigo-basics",
    );
    expect(resolveContentHref("n5-u01-perkenalan-harian", "id")).toBe(
      "/id/learn/perkenalan-harian",
    );
    expect(resolveContentHref("n5-s0", "id")).toBe("/id/learn#n5-s0");
    expect(resolveContentHref("choukai-n5-greeting", "id")).toBe("/id/choukai");
  });
});
