export const GLYPH_VIEWBOX_SIZE = 109;
export const GLYPH_HALF = GLYPH_VIEWBOX_SIZE / 2;
export const YOON_VIEWBOX_WIDTH = 198;
export const YOON_GUIDE_SPLIT_X = YOON_VIEWBOX_WIDTH / 2;

export interface KanjiVgStroke {
  id: string;
  number: number;
  d: string;
  labelX: number;
  labelY: number;
  transform?: string;
}

export interface ParsedKanjiVg {
  viewBox: string;
  strokes: KanjiVgStroke[];
}

export type ParseKanjiVgResult =
  | { ok: true; data: ParsedKanjiVg }
  | { ok: false; error: string };

function readAttribute(tag: string, name: string): string | undefined {
  const match = new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`).exec(tag);
  return match?.[1];
}

export function parseKanjiVgSvg(svgText: string): ParseKanjiVgResult {
  const withoutComments = svgText.replace(/<!--[\s\S]*?-->/g, "");
  const viewBoxMatch = /\bviewBox\s*=\s*"([^"]+)"/.exec(withoutComments);
  const viewBox =
    viewBoxMatch?.[1] ?? `0 0 ${GLYPH_VIEWBOX_SIZE} ${GLYPH_VIEWBOX_SIZE}`;

  const pathTags = withoutComments.match(/<path\b[^>]*>/g) ?? [];
  if (pathTags.length === 0) {
    return {
      ok: false,
      error: "SVG contains no stroke path elements.",
    };
  }

  const labelsByNumber = new Map<number, { x: number; y: number }>();
  const labelsByIndex: Array<{ x: number; y: number }> = [];
  const textRegex = /<text\b([^>]*)>([\s\S]*?)<\/text>/g;
  let textMatch: RegExpExecArray | null;
  while ((textMatch = textRegex.exec(withoutComments)) !== null) {
    const attrs = textMatch[1] ?? "";
    const content = (textMatch[2] ?? "").trim();
    const transform = readAttribute(attrs, "transform") ?? "";
    const matrixMatch =
      /matrix\(\s*[\d.-]+\s+[\d.-]+\s+[\d.-]+\s+[\d.-]+\s+([\d.-]+)\s+([\d.-]+)\s*\)/.exec(
        transform,
      );
    if (matrixMatch) {
      const point = {
        x: Number.parseFloat(matrixMatch[1]),
        y: Number.parseFloat(matrixMatch[2]),
      };
      labelsByIndex.push(point);
      const num = Number.parseInt(content, 10);
      if (Number.isFinite(num) && String(num) === content) {
        labelsByNumber.set(num, point);
      }
    }
  }

  const strokes: KanjiVgStroke[] = [];
  for (let i = 0; i < pathTags.length; i += 1) {
    const tag = pathTags[i];
    const d = readAttribute(tag, "d");
    if (!d) continue;
    const id = readAttribute(tag, "id") ?? `stroke-${i + 1}`;
    const strokeNumber = strokes.length + 1;
    const label = labelsByNumber.get(strokeNumber) ?? labelsByIndex[i];
    strokes.push({
      id,
      number: strokeNumber,
      d,
      labelX: label?.x ?? 10,
      labelY: label?.y ?? 14,
      transform: undefined,
    });
  }

  if (strokes.length === 0) {
    return {
      ok: false,
      error: "SVG contains no valid stroke path coordinates.",
    };
  }

  return {
    ok: true,
    data: { viewBox, strokes },
  };
}

export interface ComposeKanjiVgOptions {
  layout?: "yoon" | "sequence";
}

export function composeKanjiVg(
  glyphs: readonly ParsedKanjiVg[],
  options: ComposeKanjiVgOptions = {},
): ParsedKanjiVg {
  if (glyphs.length === 0) {
    return {
      viewBox: `0 0 ${GLYPH_VIEWBOX_SIZE} ${GLYPH_VIEWBOX_SIZE}`,
      strokes: [],
    };
  }
  if (glyphs.length === 1) {
    return glyphs[0];
  }

  const layout = options.layout ?? "yoon";
  const isYoon = layout === "yoon" && glyphs.length === 2;
  const strokes: KanjiVgStroke[] = [];
  glyphs.forEach((glyph, glyphIndex) => {
    const transform =
      isYoon && glyphIndex === 1
        ? "translate(94, 18) scale(0.82)"
        : glyphIndex > 0
          ? `translate(${glyphIndex * GLYPH_VIEWBOX_SIZE}, 0)`
          : undefined;

    glyph.strokes.forEach((stroke) => {
      strokes.push({
        ...stroke,
        id: `${stroke.id}-g${glyphIndex}`,
        number: strokes.length + 1,
        transform,
      });
    });
  });

  const viewBox = isYoon
    ? `0 0 ${YOON_VIEWBOX_WIDTH} ${GLYPH_VIEWBOX_SIZE}`
    : `0 0 ${glyphs.length * GLYPH_VIEWBOX_SIZE} ${GLYPH_VIEWBOX_SIZE}`;

  return { viewBox, strokes };
}
