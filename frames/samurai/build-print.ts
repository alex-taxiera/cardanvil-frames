/*
 * Brings the sheets closer to the printed cards. Run it once, after
 * `pnpm psd assets` writes them:
 *
 *     node frames/samurai/build-print.ts
 *
 * - The PSD's red is crimson, its green emerald and its gold olive. Print's are brick
 *   red, forest green and bronze (NEO 319, 325, 327), so every red, green and gold
 *   sheet, crown and plate is turned to those. White and the neon light stay white.
 * - Card Anvil draws no holofoil stamp, so its hole showed as a black bite out of the
 *   frame. It is filled as on print's commons and uncommons (NEO 310, 325): with a
 *   shallow bowl of the bar's own color.
 */
import {
  at,
  HEIGHT,
  readSheet,
  WIDTH,
  writeSheet,
} from "../../scripts/sheet-png.ts";

const share = (value: number) => Math.min(1, Math.max(0, value));

/** Each color's way from the PSD to print: [red, green, blue], by how vivid the pixel is. */
const TURN: Record<
  string,
  (r: number, g: number, b: number, vivid: number) => [number, number, number]
> = {
  r: (r, g, b, vivid) => [
    r,
    Math.max(g, g + (0.27 * r - g) * vivid * (1 - g / 255)),
    b * (1 - 0.35 * vivid) + 0.1 * r * vivid,
  ],
  g: (r, g, b, vivid) => [
    r + 0.3 * g * vivid * (1 - r / 255),
    g * (1 - 0.2 * vivid),
    b * (1 - 0.22 * vivid),
  ],
  m: (r, g, b, vivid) => [
    r * (1 - 0.08 * vivid),
    g * (1 - 0.2 * vivid),
    b + 0.1 * r * vivid * (1 - b / 255),
  ],
};

function turn(pixels: Uint8Array, color: string) {
  const way = TURN[color];
  if (!way) {
    return;
  }
  for (let i = 0; i < pixels.length; i += 4) {
    const [r, g, b] = [at(pixels, i), at(pixels, i + 1), at(pixels, i + 2)];
    const most = Math.max(r, g, b);
    if (most > 0) {
      const vivid = share((2 * (most - Math.min(r, g, b))) / most);
      pixels.set(way(r, g, b, vivid), i);
    }
  }
}

/** The stamp's hole: its two lower tips, and how high its arch reaches. */
const HOLE = { left: 1446, right: 1820, tip: 4050, top: 3941 };
/** The bowl that fills it: its ends, and how low it hangs. */
const BOWL = { left: 1456, right: 1810, end: 4014, low: 4042 };
/** The bar's plain face beside the hole, whose color fills it. */
const FACE = { left: 1020, right: 1120, top: 3984, bottom: 3994 };
/** How far the fill reaches over the hole's soft edge, and how softly. */
const OVER = 20;
const SOFT = 6;

const middle = (HOLE.left + HOLE.right) / 2;
const rise = HOLE.tip - HOLE.top;
const radius = (((HOLE.right - HOLE.left) / 2) ** 2 + rise ** 2) / (2 * rise);
const holeTop = (x: number) =>
  HOLE.top + radius - Math.sqrt(radius ** 2 - (x - middle) ** 2);
const bowlFoot = (x: number) =>
  BOWL.end +
  (BOWL.low - BOWL.end) *
    Math.sqrt(share(1 - ((2 * (x - middle)) / (BOWL.right - BOWL.left)) ** 2));

function fillHole(sheet: Uint8Array) {
  const face = [0, 1, 2].map((channel) => {
    let total = 0;
    for (let y = FACE.top; y < FACE.bottom; y++) {
      for (let x = FACE.left; x < FACE.right; x++) {
        total += at(sheet, (y * WIDTH + x) * 4 + channel);
      }
    }
    return total / ((FACE.bottom - FACE.top) * (FACE.right - FACE.left));
  });
  for (let x = BOWL.left; x <= BOWL.right; x++) {
    const from = Math.max(HOLE.top + 2, holeTop(x) - OVER);
    for (let y = Math.floor(from); y <= HOLE.tip; y++) {
      const fill = share((y - from) / SOFT) * share(bowlFoot(x) - y);
      const i = (y * WIDTH + x) * 4;
      for (const channel of [0, 1, 2]) {
        const was = at(sheet, i + channel);
        sheet[i + channel] = was + (at(face, channel) - was) * fill;
      }
    }
  }
}

const SETS = [
  { folder: "base", width: WIDTH, height: HEIGHT },
  { folder: "crowns", width: 2826, height: 313 },
  { folder: "pt", width: 585, height: 282 },
] as const;

for (const { folder, ...size } of SETS) {
  for (const color of ["w", "u", "b", "r", "g", "m", "a", "c", "l"]) {
    if (folder !== "base" && !TURN[color]) {
      continue;
    }
    const path = new URL(`./regular/${folder}/${color}.png`, import.meta.url);
    const pixels = readSheet(path, size);
    turn(pixels, color);
    if (folder === "base") {
      fillHole(pixels);
    }
    writeSheet(path, pixels, { ...size, level: 9 });
  }
}
