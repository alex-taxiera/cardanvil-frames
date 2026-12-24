/*
 * Colours the gold sheet. In the PSD it is the white one again, beige glass in
 * grey-brown leading, where printed gold and two-colour cards are amber glass in
 * gold leading (DMU 295, 299, 302, 311). The picture is the same, so this maps
 * each pixel's brightness to the colour the prints have there, keeping a little
 * of its own tint. It also draws two shapes for the masks: the text box's glass
 * and the frame's outline. Export the recipe first, then run this before the
 * assets:
 *
 *     pnpm psd export frames/stained-glass/psd-recipe.json --psd <TorresStainedGlass.psd>
 *     node frames/stained-glass/build-gold.ts
 *     pnpm psd assets frames/stained-glass/psd-recipe.json
 *
 * It reads `raw/base/` and `raw/mask/frame.png`, and writes `raw/print/m.png`,
 * `raw/print/rules.png` and `raw/print/frame.png`.
 */
import {
  at,
  HEIGHT,
  readSheet,
  WIDTH,
  writeSheet,
} from "../../scripts/sheet-png.ts";

type Color = readonly [number, number, number];

const raw = new URL("../../.psd-export/stained-glass/raw/", import.meta.url);

/** Brightness on the PSD's sheet, and the printed gold there. */
const GOLD: readonly (readonly [brightness: number, color: Color])[] = [
  [0, [0, 0, 0]],
  [50, [76, 50, 22]],
  [73, [93, 65, 28]],
  [118, [155, 106, 36]],
  [140, [186, 133, 44]],
  [160, [206, 158, 54]],
  [185, [226, 186, 86]],
  [255, [255, 240, 200]],
];

/** How much of the colour comes from the prints; the rest is the pixel's own. */
const PRINTED = 0.85;

/** The printed gold for each brightness from 0 to 255. */
const palette = Array.from({ length: 256 }, (_, value): Color => {
  const i = Math.max(
    1,
    GOLD.findIndex(([brightness]) => brightness >= value),
  );
  const [low, from] = GOLD[i - 1] ?? [0, [0, 0, 0]];
  const [high, to] = GOLD[i] ?? [255, [255, 255, 255]];
  const t = (value - low) / (high - low);
  const mix = (c: 0 | 1 | 2) => from[c] + (to[c] - from[c]) * t;
  return [mix(0), mix(1), mix(2)];
});

const gold = readSheet(new URL("base/m.png", raw));
for (let i = 0; i < gold.length; i += 4) {
  const own = [at(gold, i), at(gold, i + 1), at(gold, i + 2)] as const;
  const brightness = 0.299 * own[0] + 0.587 * own[1] + 0.114 * own[2];
  const printed = palette[Math.round(brightness)];
  if (at(gold, i + 3) === 0 || brightness < 1 || !printed) {
    continue;
  }
  for (const c of [0, 1, 2] as const) {
    // The pixel's own tint, moved to the gold's brightness.
    const tinted = (own[c] / brightness) * printed[c];
    gold[i + c] = Math.min(
      255,
      Math.round(PRINTED * printed[c] + (1 - PRINTED) * tinted),
    );
  }
}
writeSheet(new URL("print/m.png", raw), gold);

/**
 * A sheet that is white, in each column, from the first row `isInside` holds for
 * to the last, wherever it holds for at least `least` rows.
 */
function fillColumns(
  isInside: (i: number) => boolean,
  [top, bottom]: readonly [number, number],
  least: number,
) {
  const out = new Uint8Array(WIDTH * HEIGHT * 4);
  for (let x = 0; x < WIDTH; x++) {
    const rows: number[] = [];
    for (let y = top; y < bottom; y++) {
      if (isInside((y * WIDTH + x) * 4)) {
        rows.push(y);
      }
    }
    if (rows.length < least) {
      continue;
    }
    for (let y = at(rows, 0); y <= at(rows, rows.length - 1); y++) {
      out.set([255, 255, 255, 255], (y * WIDTH + x) * 4);
    }
  }
  return out;
}

/** The text box's glass is where blue and red differ; its leading is alike. */
const blue = readSheet(new URL("base/u.png", raw));
const red = readSheet(new URL("base/r.png", raw));
const isGlass = (i: number) =>
  Math.max(
    Math.abs(at(blue, i) - at(red, i)),
    Math.abs(at(blue, i + 1) - at(red, i + 1)),
    Math.abs(at(blue, i + 2) - at(red, i + 2)),
  ) > 14;
const rules = fillColumns(isGlass, [2752, 3978], 800);
writeSheet(new URL("print/rules.png", raw), rules);

const outline = readSheet(new URL("mask/frame.png", raw));
const frame = fillColumns((i) => at(outline, i + 3) > 0, [0, HEIGHT], 1);
writeSheet(new URL("print/frame.png", raw), frame);
