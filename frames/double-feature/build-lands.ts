/*
 * Draws the land sheets. The PSD's lands wear the brush strokes of any other
 * card, but printed ones (DBL 260-267 and 528-534) have grey stone at the sides
 * and a thin line in their colours round the bars, the art and the text box;
 * colourless ones have the stone and no line. Export the recipe first, then run
 * this before the assets:
 *
 *     pnpm psd export frames/double-feature/psd-recipe.json --psd <file>
 *     node frames/double-feature/build-lands.ts
 *     pnpm psd assets frames/double-feature/psd-recipe.json
 *
 * It reads `raw/base/c.png` and writes `raw/land/<colour>.png`. The line's place
 * and colours are measured on the printed cards. The stone is drawn here, not
 * copied from them.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { crc32, deflateSync, inflateSync } from "node:zlib";

type Rgb = readonly [number, number, number];

const WIDTH = 3264;
const HEIGHT = 4440;

/** The middle of the line. Each bar's ends are arcs from corner to corner. */
const LINE = {
  left: 348,
  right: 2921,
  bars: [
    { top: 320, bottom: 584 },
    { top: 2484, bottom: 2747 },
  ],
  bottom: 3996,
  /** How far a bar's ends reach past the sides. */
  bulge: 46,
  halfWidth: 10,
  /** The black between the line and the stone or the art. */
  gap: 8,
} as const;

/** Heights at which the line's colour was measured; it changes evenly between. */
const STOPS = [317, 660, 940, 1340, 1740, 2140, 2380, 2473, 2859];
/** The line's colour at each of those heights. A colourless land (l) has none. */
const COLORS: Record<string, readonly Rgb[] | undefined> = {
  w: [
    [174, 176, 181],
    [176, 182, 188],
    [187, 192, 197],
    [201, 206, 211],
    [216, 221, 228],
    [226, 228, 236],
    [238, 238, 243],
    [238, 239, 246],
    [247, 247, 252],
  ],
  u: [
    [35, 47, 145],
    [37, 63, 160],
    [42, 70, 165],
    [46, 86, 178],
    [49, 116, 200],
    [64, 165, 225],
    [84, 171, 201],
    [92, 172, 194],
    [110, 181, 189],
  ],
  b: [
    [40, 27, 82],
    [48, 27, 85],
    [54, 30, 95],
    [67, 37, 110],
    [88, 42, 122],
    [107, 52, 135],
    [115, 57, 141],
    [116, 52, 140],
    [128, 58, 145],
  ],
  r: [
    [96, 18, 17],
    [104, 20, 14],
    [121, 22, 13],
    [148, 27, 14],
    [175, 37, 21],
    [190, 47, 26],
    [202, 54, 29],
    [200, 48, 31],
    [216, 66, 34],
  ],
  g: [
    [37, 81, 41],
    [48, 87, 36],
    [56, 96, 42],
    [76, 119, 52],
    [90, 136, 56],
    [110, 157, 66],
    [122, 171, 71],
    [120, 173, 75],
    [133, 184, 79],
  ],
  m: [
    [130, 77, 32],
    [146, 95, 34],
    [159, 108, 37],
    [187, 138, 46],
    [207, 160, 55],
    [212, 175, 68],
    [219, 182, 75],
    [219, 182, 83],
    [224, 188, 80],
  ],
  l: undefined,
};

/** How bright the stone's faces are down the sheet, as [height, brightness]. */
const STONE = [
  [250, 150],
  [1700, 138],
  [2150, 84],
  [2500, 56],
  [3900, 48],
] as const;

const raw = new URL("../../.psd-export/double-feature/raw/", import.meta.url);

const at = (values: ArrayLike<number>, i: number) => values[i] ?? 0;
const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** The RGBA pixels of an 8-bit RGBA PNG the size of the sheet. */
function readPng(path: string): Uint8Array {
  const file = readFileSync(new URL(path, raw));
  const data: Buffer[] = [];
  for (let start = 8; start < file.length;) {
    const length = file.readUInt32BE(start);
    const type = file.toString("latin1", start + 4, start + 8);
    const body = file.subarray(start + 8, start + 8 + length);
    if (type === "IHDR") {
      const isSheet =
        body.readUInt32BE(0) === WIDTH &&
        body.readUInt32BE(4) === HEIGHT &&
        body[8] === 8 &&
        body[9] === 6 &&
        body[12] === 0;
      if (!isSheet) {
        throw new Error(`${path}: not an 8-bit RGBA sheet`);
      }
    } else if (type === "IDAT") {
      data.push(body);
    }
    start += length + 12;
  }
  const lines = inflateSync(Buffer.concat(data));
  const stride = WIDTH * 4;
  const out = new Uint8Array(HEIGHT * stride);
  for (let y = 0; y < HEIGHT; y++) {
    const start = y * (stride + 1);
    const filter = at(lines, start);
    for (let i = 0; i < stride; i++) {
      const here = y * stride + i;
      const left = i < 4 ? 0 : at(out, here - 4);
      const up = y === 0 ? 0 : at(out, here - stride);
      let guess = 0;
      if (filter === 1) {
        guess = left;
      } else if (filter === 2) {
        guess = up;
      } else if (filter === 3) {
        guess = (left + up) >> 1;
      } else if (filter === 4) {
        const corner = i < 4 || y === 0 ? 0 : at(out, here - stride - 4);
        const toLeft = Math.abs(up - corner);
        const toUp = Math.abs(left - corner);
        const toCorner = Math.abs(left + up - 2 * corner);
        const nearest = toUp <= toCorner ? up : corner;
        guess = toLeft <= toUp && toLeft <= toCorner ? left : nearest;
      }
      out[here] = at(lines, start + 1 + i) + guess;
    }
  }
  return out;
}

/** An RGBA PNG, each line stored less the one above it. */
function writePng(pixels: Uint8Array): Buffer {
  const stride = WIDTH * 4;
  const lines = Buffer.alloc(HEIGHT * (stride + 1));
  for (let y = 0; y < HEIGHT; y++) {
    const start = y * (stride + 1);
    lines[start] = 2;
    for (let i = 0; i < stride; i++) {
      const above = y === 0 ? 0 : at(pixels, (y - 1) * stride + i);
      lines[start + 1 + i] = at(pixels, y * stride + i) - above;
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(WIDTH, 0);
  header.writeUInt32BE(HEIGHT, 4);
  // 8-bit RGBA.
  header.set([8, 6], 8);
  const chunk = (type: string, body: Buffer) => {
    const tagged = Buffer.concat([Buffer.from(type, "latin1"), body]);
    const ends = Buffer.alloc(8);
    ends.writeUInt32BE(body.length, 0);
    ends.writeUInt32BE(crc32(tagged), 4);
    return [ends.subarray(0, 4), tagged, ends.subarray(4)];
  };
  return Buffer.concat([
    Buffer.from("\x89PNG\r\n\x1a\n", "latin1"),
    ...chunk("IHDR", header),
    ...chunk("IDAT", deflateSync(lines, { level: 1 })),
    ...chunk("IEND", Buffer.alloc(0)),
  ]);
}

/** `values` read at `y`, going evenly from each height in `stops` to the next. */
function along(stops: readonly number[], values: readonly number[], y: number) {
  const next = stops.findIndex((stop) => stop > y);
  if (next <= 0) {
    return at(values, next === 0 ? 0 : values.length - 1);
  }
  const from = at(stops, next - 1);
  const share = (y - from) / (at(stops, next) - from);
  return at(values, next - 1) * (1 - share) + at(values, next) * share;
}

/** How far a bar's end reaches past the side at `y`, or 0 off the bar. */
function bulgeAt(y: number, { top, bottom }: { top: number; bottom: number }) {
  const half = (bottom - top) / 2;
  const radius = (half * half + LINE.bulge * LINE.bulge) / (2 * LINE.bulge);
  const fromMiddle = y - (top + bottom) / 2;
  return Math.abs(fromMiddle) > half
    ? 0
    : Math.sqrt(radius * radius - fromMiddle * fromMiddle) -
        (radius - LINE.bulge);
}

/** How far outside the line's middle a pixel is; less than 0 is inside. */
function outsideLine(x: number, y: number) {
  const top = LINE.bars[0].top;
  const reach = (height: number) =>
    Math.max(...LINE.bars.map((bar) => bulgeAt(height, bar)));
  const inY = Math.min(LINE.bottom, Math.max(top, y));
  const bulge = reach(inY);
  // The slope of an end's arc, to measure straight across the line.
  const slope = (reach(inY + 1) - reach(inY - 1)) / 2;
  const across = Math.max(LINE.left - x, x - LINE.right) - bulge;
  const sides = across / Math.hypot(1, Math.abs(slope) < 1 ? slope : 0);
  const ends = Math.max(top - y, y - LINE.bottom);
  return sides > 0 && ends > 0
    ? Math.hypot(sides, ends)
    : Math.max(sides, ends);
}

/** How far a pixel is from the nearest part of the line. */
function toLine(x: number, y: number) {
  let nearest = Math.abs(outsideLine(x, y));
  if (x >= LINE.left && x <= LINE.right) {
    for (const bar of LINE.bars) {
      nearest = Math.min(
        nearest,
        Math.abs(y - bar.top),
        Math.abs(y - bar.bottom),
      );
    }
  }
  return nearest;
}

/** A repeatable random number from 0 to 1 for a point on a grid. */
function random(x: number, y: number, seed: number) {
  let hash = Math.imul(x, 374761393) + Math.imul(y, 668265263) + seed * 69069;
  hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
  return ((hash ^ (hash >>> 16)) >>> 0) / 2 ** 32;
}

/** Smooth random patches about `size` pixels across, from 0 to 1. */
function patches(x: number, y: number, size: number) {
  const left = Math.floor(x / size);
  const top = Math.floor(y / size);
  const ease = (share: number) => share * share * (3 - 2 * share);
  const right = ease(x / size - left);
  const down = ease(y / size - top);
  const row = (line: number) =>
    random(left, line, size) * (1 - right) +
    random(left + 1, line, size) * right;
  return row(top) * (1 - down) + row(top + 1) * down;
}

/** The stone's grey at a pixel: worn faces broken up by black pits. */
function stoneAt(x: number, y: number) {
  const face = along(
    STONE.map(([height]) => height),
    STONE.map(([, brightness]) => brightness),
    y,
  );
  const rough =
    0.4 * patches(x, y, 110) +
    0.3 * patches(x, y, 47) +
    0.2 * patches(x, y, 21) +
    0.1 * patches(x, y, 9);
  const solid = clamp((rough - 0.33) / 0.16);
  const grain =
    0.72 + 0.4 * patches(x, y, 33) + 0.16 * (patches(x, y, 5) - 0.5);
  return 15 + solid * (face * grain - 15);
}

const sheet = readPng("base/c.png");
/** The sheet with stone in place of the brush strokes, and black round it. */
const plain = sheet.slice();
/** How much of each pixel is the line, and how much is it and its black edge. */
const lineCover = new Float32Array(WIDTH * HEIGHT);
const edgeCover = new Float32Array(WIDTH * HEIGHT);
for (let y = 0; y < HEIGHT; y++) {
  for (let x = 0; x < WIDTH; x++) {
    const i = y * WIDTH + x;
    // The black border is all but 0; the frame inside it is 15 or more.
    const inFrame = clamp((at(sheet, i * 4) - 2) / 10);
    const outside = outsideLine(x, y);
    const isSide = y < LINE.bottom - 2 * LINE.halfWidth;
    if (inFrame > 0 && outside > -LINE.halfWidth - LINE.gap && isSide) {
      const isStone = clamp(outside - LINE.halfWidth - LINE.gap);
      const grey = isStone * stoneAt(x, y) + (1 - isStone) * 15;
      plain.fill(Math.round(inFrame * grey), i * 4, i * 4 + 3);
    } else if (outside > 0 && inFrame > 0) {
      plain.fill(Math.round(inFrame * 15), i * 4, i * 4 + 3);
    }
    const distance = toLine(x, y);
    lineCover[i] = clamp(LINE.halfWidth + 0.5 - distance);
    edgeCover[i] = clamp(LINE.halfWidth + LINE.gap + 0.5 - distance);
  }
}

mkdirSync(new URL("land/", raw), { recursive: true });
for (const [color, ramp] of Object.entries(COLORS)) {
  const pixels = plain.slice();
  for (let y = 0; ramp && y < HEIGHT; y++) {
    const line = [0, 1, 2].map((c) =>
      along(
        STOPS,
        ramp.map((rgb) => rgb[c] ?? 0),
        y,
      ),
    );
    for (let i = y * WIDTH; i < (y + 1) * WIDTH; i++) {
      const edge = at(edgeCover, i);
      if (edge === 0) {
        continue;
      }
      const before = at(pixels, i * 4 + 3) / 255;
      const after = edge + before * (1 - edge);
      for (const [c, shade] of line.entries()) {
        const mixed = at(lineCover, i) * shade + (1 - at(lineCover, i)) * 15;
        const under = at(pixels, i * 4 + c) * before * (1 - edge);
        pixels[i * 4 + c] = Math.round((mixed * edge + under) / after);
      }
      pixels[i * 4 + 3] = Math.round(after * 255);
    }
  }
  writeFileSync(new URL(`land/${color}.png`, raw), writePng(pixels));
  console.log(`land/${color}.png`);
}
