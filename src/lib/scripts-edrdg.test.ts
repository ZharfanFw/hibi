import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { afterEach, describe, expect, it } from "vitest";
// @ts-expect-error -- ESM .mjs helper has no .d.ts (tsconfig allowJs is false)
import * as edrdg from "../../scripts/lib/edrdg.mjs";
// @ts-expect-error -- ESM .mjs helper has no .d.ts (tsconfig allowJs is false)
import * as tsLoader from "../../scripts/lib/ts-loader.mjs";

interface KanjidicEntry {
  char: string;
  codepoint: string;
  strokeCount: number;
  onyomi: string[];
  kunyomi: string[];
  meaningsEn: string[];
}

interface JmdictEntry {
  entSeq: string;
  kebs: string[];
  rebs: string[];
  meaningEn: string;
  isKanaOnly: boolean;
}

interface JmdictIndex {
  byWordReading: Map<string, JmdictEntry>;
  byWord: Map<string, JmdictEntry>;
  byReading: Map<string, JmdictEntry>;
}

interface SvgInfo {
  hex: string;
  exists: boolean;
  strokeCount: number | null;
}

const decodeXmlEntities = edrdg.decodeXmlEntities as (str: string) => string;
const slugify = edrdg.slugify as (romaji: string, fallbackIdx: number) => string;
const readGzipXml = edrdg.readGzipXml as (filePath: string) => string;
const inspectSvgOnDisk = edrdg.inspectSvgOnDisk as (char: string, kanjivgDir: string) => SvgInfo;
const parseKanjidic2 = edrdg.parseKanjidic2 as (
  xmlText: string,
  targetChars: Set<string>,
) => Map<string, KanjidicEntry>;
const parseJmdict = edrdg.parseJmdict as (
  xmlText: string,
  neededWords: Set<string>,
  neededReadings: Set<string>,
  options?: { preferKanaOnlyReading?: boolean },
) => JmdictIndex;
const resolveTsTarget = tsLoader.resolveTsTarget as (basePath: string) => string | null;

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "hibi-scripts-lib-"));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe("scripts/lib/edrdg.mjs", () => {
  it("decodes XML entities and slugifies romaji with fallback", () => {
    expect(decodeXmlEntities("rock &amp; &lt;roll&gt; &quot;hi&quot; &apos;ok&apos;")).toBe(
      `rock & <roll> "hi" 'ok'`,
    );
    expect(slugify(" Benkyou Suru! ", 3)).toBe("benkyou-suru");
    expect(slugify("---", 7)).toBe("item-7");
  });

  it("parses KANJIDIC2 entries and validates header", () => {
    const xml = `
      <kanjidic2>
        <!-- KANJIDIC2 -->
        <character>
          <literal>直</literal>
          <codepoint><cp_value cp_type="ucs">76f4</cp_value></codepoint>
          <misc><stroke_count>8</stroke_count></misc>
          <reading_meaning><rmgroup>
            <reading r_type="ja_on">チョク</reading>
            <reading r_type="ja_kun">なお.す</reading>
            <meaning>straightaway</meaning>
            <meaning m_lang="fr">tout droit</meaning>
            <meaning>honesty &amp; frankness</meaning>
          </rmgroup></reading_meaning>
        </character>
      </kanjidic2>
    `;
    const map = parseKanjidic2(xml, new Set(["直", "無"]));
    expect(map.size).toBe(1);
    expect(map.get("直")).toEqual({
      char: "直",
      codepoint: "076f4",
      strokeCount: 8,
      onyomi: ["チョク"],
      kunyomi: ["なお.す"],
      meaningsEn: ["straightaway", "honesty & frankness"],
    });
    expect(() => parseKanjidic2("<invalid/>", new Set(["直"]))).toThrow("KANJIDIC2");
  });

  it("parses JMdict with configurable kana-only reading preference", () => {
    const xml = `
      <JMdict>
        <entry>
          <ent_seq>100</ent_seq>
          <k_ele><keb>漢字</keb></k_ele>
          <r_ele><reb>かんじ</reb></r_ele>
          <sense><gloss>kanji</gloss></sense>
        </entry>
        <entry>
          <ent_seq>200</ent_seq>
          <r_ele><reb>かんじ</reb></r_ele>
          <sense><gloss>kana-only gloss</gloss><gloss>kana-only gloss</gloss></sense>
        </entry>
      </JMdict>
    `;
    const n4Index = parseJmdict(xml, new Set(["漢字"]), new Set(["かんじ"]));
    expect(n4Index.byWordReading.get("漢字::かんじ")?.entSeq).toBe("100");
    expect(n4Index.byWord.get("漢字")?.entSeq).toBe("100");
    expect(n4Index.byReading.get("かんじ")?.entSeq).toBe("200");
    expect(n4Index.byReading.get("かんじ")?.meaningEn).toBe("kana-only gloss");

    const n5Index = parseJmdict(xml, new Set(["漢字"]), new Set(["かんじ"]), {
      preferKanaOnlyReading: false,
    });
    expect(n5Index.byReading.get("かんじ")?.entSeq).toBe("100");
    expect(() => parseJmdict("<bad/>", new Set(), new Set())).toThrow("JMdict");
  });

  it("reads gzipped XML and inspects KanjiVG SVGs excluding comment paths", () => {
    const dir = makeTempDir();
    const gzPath = path.join(dir, "sample.xml.gz");
    fs.writeFileSync(gzPath, gzipSync("<root>ok</root>"));
    expect(readGzipXml(gzPath)).toBe("<root>ok</root>");

    const hex = "直".codePointAt(0)!.toString(16).padStart(5, "0");
    fs.writeFileSync(
      path.join(dir, `${hex}.svg`),
      `<svg><!-- <path d="ignored"/> --><path d="M0 0"/><path d="M1 1"/></svg>`,
    );
    expect(inspectSvgOnDisk("直", dir)).toEqual({ hex, exists: true, strokeCount: 2 });
    expect(inspectSvgOnDisk("無", dir)).toEqual({
      hex: "無".codePointAt(0)!.toString(16).padStart(5, "0"),
      exists: false,
      strokeCount: null,
    });
  });
});

describe("scripts/lib/ts-loader.mjs", () => {
  it("resolves .ts files and index.ts directories while ignoring .tsx", () => {
    const dir = makeTempDir();
    const directTs = path.join(dir, "foo.ts");
    const indexDir = path.join(dir, "bar");
    const tsxOnly = path.join(dir, "comp.tsx");
    fs.writeFileSync(directTs, "export const x = 1;\n");
    fs.mkdirSync(indexDir);
    fs.writeFileSync(path.join(indexDir, "index.ts"), "export const y = 2;\n");
    fs.writeFileSync(tsxOnly, "export const C = () => null;\n");

    expect(resolveTsTarget(path.join(dir, "foo"))).toBe(directTs);
    expect(resolveTsTarget(indexDir)).toBe(path.join(indexDir, "index.ts"));
    expect(resolveTsTarget(path.join(dir, "comp"))).toBeNull();
    expect(resolveTsTarget(path.join(dir, "missing"))).toBeNull();
  });
});
