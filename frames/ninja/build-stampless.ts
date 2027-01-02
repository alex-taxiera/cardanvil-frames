/*
 * Fills the hole for the holofoil stamp in the regular style's sheets, as print's
 * commons and uncommons have it (NEO 331, 332, 334): two small arches that meet in a
 * point. Card Anvil draws no stamp, so the hole showed as a black bite out of the
 * frame. Run it once, after `pnpm psd assets` writes the sheets:
 *
 *     node frames/ninja/build-stampless.ts
 */
import { at, readSheet, WIDTH, writeSheet } from "../../scripts/sheet-png.ts";

const COLORS = ["w", "u", "b", "r", "g", "m", "a", "c", "l"] as const;

/** The hole: its two lower tips, and how high its arch reaches between them. */
const HOLE = { left: 1452, right: 1812, tip: 4022, top: 3937 };
/** The two arches that take its place reach up to here. */
const ARCH_TOP = 3980;
/** The bar's plain face, beside the hole, whose color fills it. */
const FACE = { left: 1020, right: 1120, top: 3945, bottom: 3955 };
/** How far the fill reaches over the hole's soft edge, and how softly. */
const OVER = 7;
const SOFT = 6;

const middle = (HOLE.left + HOLE.right) / 2;
const half = (HOLE.right - HOLE.left) / 2;
const rise = HOLE.tip - HOLE.top;
const radius = (half ** 2 + rise ** 2) / (2 * rise);
const share = (value: number) => Math.min(1, Math.max(0, value));

/** The hole's upper edge in a column. */
const holeTop = (x: number) =>
  HOLE.top + radius - Math.sqrt(radius ** 2 - (x - middle) ** 2);
/** The fill's lower edge in a column: the nearer of the two arches. */
function archTop(x: number) {
  const from = Math.abs(Math.abs(x - middle) - half / 2) / (half / 2);
  return HOLE.tip - (HOLE.tip - ARCH_TOP) * Math.sqrt(share(1 - from ** 2));
}

for (const color of COLORS) {
  const path = new URL(`./regular/base/${color}.png`, import.meta.url);
  const sheet = readSheet(path);
  const face = [0, 1, 2].map((channel) => {
    let total = 0;
    for (let y = FACE.top; y < FACE.bottom; y++) {
      for (let x = FACE.left; x < FACE.right; x++) {
        total += at(sheet, (y * WIDTH + x) * 4 + channel);
      }
    }
    return total / ((FACE.bottom - FACE.top) * (FACE.right - FACE.left));
  });
  for (let x = HOLE.left; x <= HOLE.right; x++) {
    const from = holeTop(x) - OVER;
    for (let y = Math.floor(from); y <= HOLE.tip; y++) {
      const fill = share((y - from) / SOFT) * share(archTop(x) - y);
      const i = (y * WIDTH + x) * 4;
      for (const channel of [0, 1, 2]) {
        const was = at(sheet, i + channel);
        sheet[i + channel] = was + (at(face, channel) - was) * fill;
      }
    }
  }
  writeSheet(path, sheet, { level: 9 });
}
