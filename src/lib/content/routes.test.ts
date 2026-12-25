import { describe, expect, it } from "vitest";
import type { ContentBundle } from "./schema";
import {
  findDokkaiBySlug,
  findGrammarBySlug,
  findKanjiBySlug,
  findUnitBySlug,
  findVocabBySlug,
  getDokkaiSlug,
  getGrammarSlug,
  getKanjiSlug,
  getTrackRoute,
  getUnitTrack,
  getVocabSlug,
  resolveContentHref,
} from "./routes";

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

describe("cross-level Reference Bank slug and track helpers", () => {
  it("strips n5/n4/n3 prefixes and resolves entries from unified CONTENT_BUNDLE", () => {
    const bundle = {
      kanji: [
        { id: "kanji-n5-mizu" },
        { id: "kanji-n4-kiku" },
      ],
      vocab: [
        { id: "vocab-n5-taberu" },
        { id: "vocab-n4-unten" },
      ],
      grammar: [
        { id: "grammar-n5-desu" },
        { id: "grammar-n4-tara" },
      ],
      dokkai: [
        { id: "dokkai-n5-park" },
        { id: "dokkai-n4-baito" },
      ],
      units: [
        { id: "n5-s1-u01-self-intro", slug: "s1-self-intro", level: "N5" },
        { id: "n4-s1-u01-potential-form", slug: "n4-s1-u01-potential-form", level: "N4" },
      ],
    } as unknown as ContentBundle;

    expect(getKanjiSlug(bundle.kanji[1])).toBe("kiku");
    expect(getVocabSlug(bundle.vocab[1])).toBe("unten");
    expect(getGrammarSlug(bundle.grammar[1])).toBe("tara");
    expect(getDokkaiSlug(bundle.dokkai[1])).toBe("baito");

    expect(findKanjiBySlug(bundle, "mizu")?.id).toBe("kanji-n5-mizu");
    expect(findKanjiBySlug(bundle, "kiku")?.id).toBe("kanji-n4-kiku");
    expect(findVocabBySlug(bundle, "unten")?.id).toBe("vocab-n4-unten");
    expect(findGrammarBySlug(bundle, "tara")?.id).toBe("grammar-n4-tara");
    expect(findDokkaiBySlug(bundle, "baito")?.id).toBe("dokkai-n4-baito");
    expect(findUnitBySlug(bundle, "n4-s1-u01-potential-form")?.id).toBe(
      "n4-s1-u01-potential-form",
    );
    expect(findKanjiBySlug(bundle, "missing")).toBeUndefined();
  });

  it("maps tracks and units to parallel /n5 and /n4 routes", () => {
    expect(getTrackRoute("jlpt-n5", "id")).toBe("/id/n5");
    expect(getTrackRoute("jlpt-n4", "en")).toBe("/en/n4");
    expect(getTrackRoute("jlpt-n4", "id", 1)).toBe("/id/n4#stage-1");
    expect(getTrackRoute("jlpt-n5", "en", 3)).toBe("/en/n5#stage-3");
    expect(getUnitTrack({ level: "N5" })).toBe("jlpt-n5");
    expect(getUnitTrack({ level: "N4" })).toBe("jlpt-n4");
  });
});
