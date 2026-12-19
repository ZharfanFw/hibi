import { describe, expect, it } from "vitest";
import { composeKanjiVg, parseKanjiVgSvg } from "./kanjivg";

const SAMPLE_A_SVG = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="109" height="109" viewBox="0 0 109 109">
<g id="kvg:StrokePaths_03042" style="fill:none;stroke:#000000;">
<g id="kvg:03042" kvg:element="あ">
  <path id="kvg:03042-s1" d="M31.01,33c0.88,0.88,2.75,1.82,5.25,1.75"/>
  <path id="kvg:03042-s2" d="M49.76,17.62c0.88,1,1.82,3.26,1.38,5.25"/>
  <path id="kvg:03042-s3" d="M65.63,44.12c0.75,1.12,1.16,4.39,0.5,6.12"/>
</g>
</g>
<g id="kvg:StrokeNumbers_03042" style="font-size:8;fill:#808080">
  <text transform="matrix(1 0 0 1 22.51 35)">1</text>
  <text transform="matrix(1 0 0 1 41.51 19)">2</text>
  <text transform="matrix(1 0 0 1 57.51 42)">3</text>
</g>
</svg>`;

const SAMPLE_SMALL_YA_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 109 109">
<g id="kvg:StrokePaths_03083">
  <path id="kvg:03083-s1" d="M10,20L30,40"/>
  <path id="kvg:03083-s2" d="M25,15L25,55"/>
</g>
<g id="kvg:StrokeNumbers_03083">
  <text transform="matrix(1 0 0 1 8 18)">1</text>
  <text transform="matrix(1 0 0 1 20 12)">2</text>
</g>
</svg>`;

describe("parseKanjiVgSvg", () => {
  it("extracts ordered strokes, path data, and stroke number coordinates", () => {
    const parsed = parseKanjiVgSvg(SAMPLE_A_SVG);

    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    expect(parsed.data.viewBox).toBe("0 0 109 109");
    expect(parsed.data.strokes).toHaveLength(3);
    expect(parsed.data.strokes[0]).toEqual({
      id: "kvg:03042-s1",
      number: 1,
      d: "M31.01,33c0.88,0.88,2.75,1.82,5.25,1.75",
      labelX: 22.51,
      labelY: 35,
      transform: undefined,
    });
    expect(parsed.data.strokes[2].labelX).toBe(57.51);
    expect(parsed.data.strokes[2].labelY).toBe(42);
  });

  it("handles self-closing paths with attributes in arbitrary order", () => {
    const svg = `<svg viewBox="0 0 109 109"><path d="M0,0L10,10" id="s1"/><text transform="matrix(1 0 0 1 5 6)">1</text></svg>`;
    const parsed = parseKanjiVgSvg(svg);

    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.data.strokes[0].d).toBe("M0,0L10,10");
    expect(parsed.data.strokes[0].labelX).toBe(5);
    expect(parsed.data.strokes[0].labelY).toBe(6);
  });

  it("ignores path tags inside XML comments and matches labels by explicit stroke number", () => {
    const svg = `<svg viewBox="0 0 109 109"><!-- <path d="M0,0L1,1"/> --><path id="s1" d="M1,1L2,2"/><path id="s2" d="M3,3L4,4"/><text transform="matrix(1 0 0 1 30 40)">2</text><text transform="matrix(1 0 0 1 10 20)">1</text></svg>`;
    const parsed = parseKanjiVgSvg(svg);

    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.data.strokes).toHaveLength(2);
    expect(parsed.data.strokes[0].labelX).toBe(10);
    expect(parsed.data.strokes[1].labelX).toBe(30);
  });

  it("rejects malformed SVG without stroke paths", () => {
    const parsed = parseKanjiVgSvg("<svg></svg>");

    expect(parsed.ok).toBe(false);
    if (parsed.ok) return;
    expect(parsed.error).toMatch(/stroke/i);
  });
});

describe("composeKanjiVg", () => {
  it("keeps a single glyph unmodified", () => {
    const single = parseKanjiVgSvg(SAMPLE_A_SVG);
    expect(single.ok).toBe(true);
    if (!single.ok) return;

    const composed = composeKanjiVg([single.data]);
    expect(composed.viewBox).toBe("0 0 109 109");
    expect(composed.strokes).toHaveLength(3);
  });

  it("composes two glyphs side by side with continuous numbering for yoon", () => {
    const base = parseKanjiVgSvg(SAMPLE_A_SVG);
    const small = parseKanjiVgSvg(SAMPLE_SMALL_YA_SVG);
    expect(base.ok && small.ok).toBe(true);
    if (!base.ok || !small.ok) return;

    const composed = composeKanjiVg([base.data, small.data]);
    expect(composed.viewBox).toBe("0 0 198 109");
    expect(composed.strokes.map((s) => s.number)).toEqual([1, 2, 3, 4, 5]);
    expect(composed.strokes[0].transform).toBeUndefined();
    expect(composed.strokes[3].transform).toContain("translate(");
    expect(composed.strokes[3].transform).toContain("scale(");
  });
});
