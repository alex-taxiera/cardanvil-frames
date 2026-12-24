/*
 * Builds `regular/pt/mCorners.png`, the Gold P/T plate with see-through
 * corners. Run it after `pnpm psd assets` writes the plates:
 *
 *     node frames/kaldheim/build-pt-corners.ts
 *
 * A two-colour card's plate is the Gold one with its left corners in the first
 * colour and its right ones in the second. Card Anvil draws one plate a card,
 * but draws a layout's `tintedImages` under it, so the frame paints the corners
 * there and this plate lays only their wood grain and outlines over them.
 *
 * `regular/ptCorners` says where the corners are: the pixels where the PSD's
 * two-colour plates differ from its Gold one. Across the plates of the five
 * colours and gold, a corner's pixel is `share * paint + grain`, where only
 * `paint` depends on the colour. Solving for all three gives the overlay, and
 * the paints to use as the tints' palette, which the script prints.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { crc32, deflateSync, inflateSync } from "node:zlib";

const COLORS = ["w", "u", "b", "r", "g", "m"] as const;
const ROUNDS = 60;
/** How far past the corners their soft outer edge reaches, in pixels. */
const EDGE = 3;

interface Picture {
  width: number;
  height: number;
  /** RGBA, a byte each. */
  pixels: Uint8Array;
}

const at = (values: ArrayLike<number>, i: number) => values[i] ?? 0;
const clamp = (value: number, max: number) => Math.min(max, Math.max(0, value));
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

/** Reads an 8-bit RGB, RGBA, grey-alpha or palette PNG. */
function readPng(path: string): Picture {
  const file = readFileSync(new URL(`./regular/${path}.png`, import.meta.url));
  const data: Buffer[] = [];
  let palette = Buffer.alloc(0);
  let alphas = Buffer.alloc(0);
  let [width, height, type, channels] = [0, 0, 0, 0];
  for (let start = 8; start < file.length;) {
    const length = file.readUInt32BE(start);
    const name = file.toString("latin1", start + 4, start + 8);
    const body = file.subarray(start + 8, start + 8 + length);
    if (name === "IHDR") {
      width = body.readUInt32BE(0);
      height = body.readUInt32BE(4);
      type = at(body, 9);
      channels = { 2: 3, 3: 1, 4: 2, 6: 4 }[type] ?? 0;
      if (body[8] !== 8 || body[12] !== 0 || channels === 0) {
        throw new Error(`${path}: a kind of PNG this does not read`);
      }
    } else if (name === "PLTE") {
      palette = body;
    } else if (name === "tRNS") {
      alphas = body;
    } else if (name === "IDAT") {
      data.push(body);
    }
    start += length + 12;
  }
  const lines = inflateSync(Buffer.concat(data));
  const stride = width * channels;
  const pixels = new Uint8Array(width * height * 4);
  let above = new Uint8Array(stride);
  for (let y = 0; y < height; y++) {
    const start = y * (stride + 1);
    const line = new Uint8Array(stride);
    for (let i = 0; i < stride; i++) {
      const left = i < channels ? 0 : at(line, i - channels);
      const up = at(above, i);
      const corner = i < channels ? 0 : at(above, i - channels);
      const toLeft = Math.abs(up - corner);
      const toUp = Math.abs(left - corner);
      const toCorner = Math.abs(left + up - 2 * corner);
      const nearest = toUp <= toCorner ? up : corner;
      const paeth = toLeft <= toUp && toLeft <= toCorner ? left : nearest;
      const guess = [0, left, up, (left + up) >> 1, paeth][at(lines, start)];
      line[i] = at(lines, start + 1 + i) + (guess ?? 0);
    }
    for (let x = 0; x < width; x++) {
      const value = (c: number) => at(line, x * channels + c);
      const entry = value(0);
      const rgba = {
        2: [entry, value(1), value(2), 255],
        3: [
          at(palette, entry * 3),
          at(palette, entry * 3 + 1),
          at(palette, entry * 3 + 2),
          alphas[entry] ?? 255,
        ],
        4: [entry, entry, entry, value(1)],
        6: [entry, value(1), value(2), value(3)],
      }[type];
      pixels.set(rgba ?? [], (y * width + x) * 4);
    }
    above = line;
  }
  return { width, height, pixels };
}

/** An RGBA PNG, each line stored less the one above it. */
function writePng({ width, height, pixels }: Picture): Buffer {
  const stride = width * 4;
  const lines = Buffer.alloc(height * (stride + 1));
  for (let y = 0; y < height; y++) {
    const start = y * (stride + 1);
    lines[start] = 2;
    for (let i = 0; i < stride; i++) {
      const above = y === 0 ? 0 : at(pixels, (y - 1) * stride + i);
      lines[start + 1 + i] = at(pixels, y * stride + i) - above;
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  // 8-bit RGBA.
  header.set([8, 6], 8);
  const chunk = (name: string, body: Buffer) => {
    const tagged = Buffer.concat([Buffer.from(name, "latin1"), body]);
    const ends = Buffer.alloc(8);
    ends.writeUInt32BE(body.length, 0);
    ends.writeUInt32BE(crc32(tagged), 4);
    return [ends.subarray(0, 4), tagged, ends.subarray(4)];
  };
  return Buffer.concat([
    Buffer.from("\x89PNG\r\n\x1a\n", "latin1"),
    ...chunk("IHDR", header),
    ...chunk("IDAT", deflateSync(lines, { level: 9 })),
    ...chunk("IEND", Buffer.alloc(0)),
  ]);
}

const plates = COLORS.map((color) => readPng(`pt/${color}`));
const corners = ["left", "right"].map((side) => readPng(`ptCorners/${side}`));
const { width, height, pixels } = readPng("pt/m");
for (const picture of [...plates, ...corners]) {
  if (picture.width !== width || picture.height !== height) {
    throw new Error("The plates and their corners must all be one size");
  }
}

const isCorner = (i: number) =>
  corners.some((side) => at(side.pixels, i * 4 + 3) > 0);
const inside = Array.from({ length: width * height }, (_, i) => i).filter(
  isCorner,
);
/** A plate's value for one channel of a pixel. */
const seen = (plate: number, i: number, c: number) =>
  at(plates[plate]?.pixels ?? [], i * 4 + c);
const mean = (i: number, c: number) =>
  sum(COLORS.map((_, plate) => seen(plate, i, c))) / COLORS.length;

/** Each colour's paint, starting from the lighter part of its corners. */
let paints = COLORS.map((_, plate) =>
  [0, 1, 2].map((c) => {
    const values = inside
      .map((i) => seen(plate, i, c))
      .toSorted((a, b) => a - b);
    return at(values, Math.floor(values.length * 0.8));
  }),
);

/** How much paint shows at a pixel, and the grain added to it. */
function solvePixel(i: number) {
  const middle = [0, 1, 2].map(
    (c) => sum(paints.map((paint) => at(paint, c))) / paints.length,
  );
  let along = 0;
  let apart = 0;
  paints.forEach((paint, plate) => {
    for (let c = 0; c < 3; c++) {
      const step = at(paint, c) - at(middle, c);
      along += step * (seen(plate, i, c) - mean(i, c));
      apart += step * step;
    }
  });
  const share = clamp(along / apart, 1);
  const grain = middle.map((paint, c) =>
    clamp(mean(i, c) - share * paint, (1 - share) * 255),
  );
  return { share, grain };
}

for (let round = 0; round < ROUNDS; round++) {
  const solved = inside.map((i) => ({ i, ...solvePixel(i) }));
  const weight = sum(solved.map(({ share }) => share * share));
  paints = paints.map((_, plate) =>
    [0, 1, 2].map((c) => {
      const pull = solved.map(
        ({ i, share, grain }) => (seen(plate, i, c) - at(grain, c)) * share,
      );
      return clamp(sum(pull) / weight, 255);
    }),
  );
}
paints = paints.map((paint) => paint.map(Math.round));

const out = pixels.slice();
for (const i of inside) {
  const { share, grain } = solvePixel(i);
  const opacity = Math.round((1 - share) * 255);
  grain.forEach((value, c) => {
    out[i * 4 + c] = opacity ? clamp((value * 255) / opacity, 255) : 0;
  });
  out[i * 4 + 3] = opacity;
}
// The corners' outer edge fades into the plate's shadow, too soft to paint
// under without the tint showing outside it. It takes the darkest colour's.
for (let i = 0; i < width * height; i++) {
  if (at(pixels, i * 4 + 3) === 255 || isCorner(i)) {
    continue;
  }
  const x = i % width;
  let isEdge = false;
  for (let dy = -EDGE; dy <= EDGE; dy++) {
    for (let dx = -EDGE; dx <= EDGE; dx++) {
      isEdge ||= x + dx >= 0 && x + dx < width && isCorner(i + dy * width + dx);
    }
  }
  for (let c = 0; isEdge && c < 3; c++) {
    out[i * 4 + c] = Math.min(...COLORS.map((_, plate) => seen(plate, i, c)));
  }
}

writeFileSync(
  new URL("./regular/pt/mCorners.png", import.meta.url),
  writePng({ width, height, pixels: out }),
);
COLORS.forEach((color, plate) => {
  const hex = (paints[plate] ?? [])
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("");
  console.log(`${color}: #${hex}`);
});
