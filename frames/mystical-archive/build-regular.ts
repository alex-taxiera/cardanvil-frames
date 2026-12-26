/*
 * Draws the 2026 sheets (Secrets of Strixhaven, SOA) from the 2021 ones, which
 * the PSD has. Run it whenever `psd assets` has rebuilt `original/base/`:
 *
 *     pnpm psd assets frames/mystical-archive/psd-recipe.json
 *     node frames/mystical-archive/build-regular.ts
 *
 * Name colours after it (`w b`) to build only their sheets.
 *
 * The two printings share every shape. Measured on all 65 English SOA cards
 * against STA's, 2026 changes three things:
 *
 *   - The title, type and rules boxes, and the rings round the two rivets, are
 *     see-through black instead of parchment, with the parchment's pattern in thin
 *     grey lines. `pattern.png` is that pattern, taken from the darkest art behind
 *     each spot of the 65 cards. The rivets lose their outline.
 *   - White's shading turns from off-white to a warm grey, and black's lines and
 *     shading swap: mid-grey lines, near-black shading.
 *   - Gold's shading, behind two-colour cards, is darker.
 *
 * Blue, red and green are the same inks in both, so their sheets keep the PSD's.
 */
import {
  at,
  HEIGHT,
  readSheet,
  WIDTH,
  writeSheet,
} from "../../scripts/sheet-png.ts";

type Color = readonly [number, number, number];

const here = new URL("./", import.meta.url);

/** The box: the art behind it keeps 41% of its light. */
const TINT: Color = [14, 20, 22];
const TINT_ALPHA = 0.59;
/** The pattern's lines, over the tint. */
const LINE = 157;
const LINE_ALPHA = 0.3;

/** A point in the title, type and rules boxes, and in each rivet's ring. */
const BOX_SEEDS = [
  [1632, 450],
  [1632, 2600],
  [1632, 3400],
  [310, 3370],
  [2953, 3370],
] as const;
/** Parchment is at least this bright, and its edge to a black line darker. */
const PARCHMENT = 185;
const OUTLINE = 24;

/** The rivets' centres and their printed size. */
const RIVETS = [
  [349.5, 3369.5],
  [2913.5, 3369.5],
] as const;
const RIVET_RADIUS = 24;
/** How far out the PSD's rivet reaches, its outline included. */
const RIVET_REACH = 40;
const RIVET_COLOR: Color = [255, 210, 15];

/**
 * The flat colours of each sheet that changed, and what they turn into. One that
 * stays is here so its edges aren't taken for a neighbour's.
 */
const RECOLORS: Record<string, readonly (readonly [Color, Color])[]> = {
  w: [
    [
      [247, 246, 245],
      [247, 246, 245],
    ],
    [
      [243, 241, 231],
      [203, 190, 175],
    ],
    [
      [184, 177, 170],
      [140, 128, 122],
    ],
    [
      [173, 173, 172],
      [138, 129, 120],
    ],
  ],
  b: [
    [
      [48, 52, 49],
      [100, 101, 100],
    ],
    [
      [100, 100, 102],
      [52, 51, 45],
    ],
    [
      [72, 72, 73],
      [26, 26, 22],
    ],
    [
      [34, 37, 34],
      [66, 64, 62],
    ],
  ],
  m: [
    [
      [240, 228, 140],
      [240, 228, 140],
    ],
    [
      [245, 212, 80],
      [180, 153, 44],
    ],
    [
      [158, 128, 34],
      [103, 86, 20],
    ],
  ],
};
/** Colorless differs from Land only in its box, so it uses that one's sheet. */
const COLORS = ["w", "u", "b", "r", "g", "m", "a", "l", "v"];
/** How far a pixel may be from a flat colour and still count as it. */
const TOLERANCE = 4;
/** How far a flat colour's soft edge reaches into the black line round it. */
const EDGE = 8;
/** How far off the blend of a flat colour and black such an edge may be. */
const OFF_BLEND = 16;

const brightest = (sheet: Uint8Array, p: number) =>
  Math.max(at(sheet, p * 4), at(sheet, p * 4 + 1), at(sheet, p * 4 + 2));

/** The pixels beside one, for walking outwards. */
const beside = (p: number) => [p - 1, p + 1, p - WIDTH, p + WIDTH];

/** The boxes: 0 outside, and how much of a pixel is parchment, up to 1, inside. */
function findBoxes(sheet: Uint8Array): Float32Array {
  const boxes = new Float32Array(WIDTH * HEIGHT);
  const queue = BOX_SEEDS.map(([x, y]) => y * WIDTH + x);
  for (let p = queue.pop(); p !== undefined; p = queue.pop()) {
    const value = brightest(sheet, p);
    if (at(boxes, p) > 0 || value < OUTLINE) {
      continue;
    }
    boxes[p] = Math.min(1, value / PARCHMENT);
    queue.push(...beside(p));
  }
  return boxes;
}

/** Turns the parchment see-through, with the pattern over it. */
function openBoxes(
  sheet: Uint8Array,
  boxes: Float32Array,
  pattern: Uint8Array,
) {
  boxes.forEach((share, p) => {
    if (share === 0) {
      return;
    }
    const line = (LINE_ALPHA * at(pattern, p * 4 + 3)) / 255;
    const tint = TINT_ALPHA * (1 - line);
    // The rest of the pixel is the black line round the box.
    const alpha = 1 - share * (1 - line - tint);
    TINT.forEach((channel, c) => {
      sheet[p * 4 + c] = Math.round(
        (share * (LINE * line + channel * tint)) / alpha,
      );
    });
    sheet[p * 4 + 3] = Math.round(255 * alpha);
  });
}

/** Marks the PSD's rivets and their outlines as box, to be drawn over again. */
function clearRivets(boxes: Float32Array) {
  forEachRivetPixel((p, distance) => {
    if (distance < RIVET_REACH) {
      boxes[p] = 1;
    }
  });
}

function drawRivets(sheet: Uint8Array) {
  forEachRivetPixel((p, distance) => {
    const cover = Math.min(1, Math.max(0, RIVET_RADIUS - distance + 0.5));
    if (cover === 0) {
      return;
    }
    const under = at(sheet, p * 4 + 3) / 255;
    const alpha = cover + under * (1 - cover);
    RIVET_COLOR.forEach((channel, c) => {
      const below = at(sheet, p * 4 + c) * under * (1 - cover);
      sheet[p * 4 + c] = Math.round((channel * cover + below) / alpha);
    });
    sheet[p * 4 + 3] = Math.round(255 * alpha);
  });
}

function forEachRivetPixel(visit: (p: number, distance: number) => void) {
  for (const [cx, cy] of RIVETS) {
    for (let y = Math.floor(cy) - RIVET_REACH; y <= cy + RIVET_REACH; y++) {
      for (let x = Math.floor(cx) - RIVET_REACH; x <= cx + RIVET_REACH; x++) {
        visit(y * WIDTH + x, Math.hypot(x - cx, y - cy));
      }
    }
  }
}

/** Swaps a sheet's flat colours, their soft edges included, outside the boxes. */
function recolor(
  sheet: Uint8Array,
  boxes: Float32Array,
  swaps: (typeof RECOLORS)[string],
) {
  const isNear = (p: number, [r, g, b]: Color) =>
    Math.abs(at(sheet, p * 4) - r) <= TOLERANCE &&
    Math.abs(at(sheet, p * 4 + 1) - g) <= TOLERANCE &&
    Math.abs(at(sheet, p * 4 + 2) - b) <= TOLERANCE;

  // Flat areas first; an edge can pass through any value, so it never starts one.
  const nearest = new Uint8Array(WIDTH * HEIGHT);
  let ring: number[] = [];
  for (let p = WIDTH; p < WIDTH * (HEIGHT - 1); p++) {
    if (at(boxes, p) > 0 || at(sheet, p * 4 + 3) === 0) {
      continue;
    }
    const swap = swaps.findIndex(
      ([from]) =>
        isNear(p, from) &&
        beside(p).every((q) => isNear(q, from)) &&
        beside(p + WIDTH).every((q) => isNear(q, from) || q === p),
    );
    if (swap >= 0) {
      nearest[p] = swap + 1;
      ring.push(p);
    }
  }
  // Then each soft edge, as part of the flat area it is nearest to.
  for (let step = 0; step < EDGE; step++) {
    const next: number[] = [];
    for (const p of ring) {
      for (const q of beside(p)) {
        const isOpen = q >= 0 && q < nearest.length && at(nearest, q) === 0;
        if (isOpen && at(boxes, q) === 0) {
          nearest[q] = at(nearest, p);
          next.push(q);
        }
      }
    }
    ring = next;
  }

  nearest.forEach((index, p) => {
    const swap = swaps[index - 1];
    if (!swap) {
      return;
    }
    const [from, to] = swap;
    const pixel = [0, 1, 2].map((c) => at(sheet, p * 4 + c));
    const sum = (values: ArrayLike<number>) =>
      at(values, 0) + at(values, 1) + at(values, 2);
    const share = sum(pixel) / sum(from);
    // Lighter than its colour: the white glint on black's crossing lines.
    const glint = Math.max(0, (sum(pixel) - sum(from)) / (3 * 255 - sum(from)));
    const blend = (color: Color, c: number) =>
      share <= 1
        ? at(color, c) * share
        : at(color, c) + (255 - at(color, c)) * glint;
    const isBlend = pixel.every(
      (value, c) => Math.abs(value - blend(from, c)) <= OFF_BLEND,
    );
    if (isBlend) {
      pixel.forEach((_, c) => {
        sheet[p * 4 + c] = Math.round(blend(to, c));
      });
    }
  });
}

const pattern = readSheet(new URL("pattern.png", here));
// The boxes are the same on every sheet; Colorless has a hole in place of one.
const boxes = findBoxes(readSheet(new URL("original/base/w.png", here)));
clearRivets(boxes);

const only = process.argv.slice(2);
for (const color of only.length > 0 ? only : COLORS) {
  const sheet = readSheet(new URL(`original/base/${color}.png`, here));
  recolor(sheet, boxes, RECOLORS[color] ?? []);
  openBoxes(sheet, boxes, pattern);
  drawRivets(sheet);
  writeSheet(new URL(`regular/base/${color}.png`, here), sheet, { level: 9 });
  console.log(`regular/base/${color}.png`);
}
