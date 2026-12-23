/*
 * Builds `regular/masks/rightHalf.png`, the paint-splatter join between a
 * two-colour card's colours, from the PSD's own two-colour layers. Export the
 * recipe first (`pnpm psd export`), then:
 *
 *     node frames/sketch/build-right-half.ts
 *
 * `pnpm psd assets` leaves the mask as it is: its `rightHalf` section solves a
 * fade that only varies across the card, and this one is splattered.
 *
 * Where a pair's render lies between its two colours' says how much of each a
 * pixel takes: `(pair - a) . (b - a) / |b - a|^2`. Pairs are weighed by how
 * far apart their colours are there, so black and white settle a pixel that
 * is the same white paper in two others. The PSD splits its crowns with the
 * frame's own splatter, so one mask suits both; the crowns' renders add the
 * part of it that is above the frame.
 *
 * A pixel no pair tells apart takes the nearest one's share if that is close
 * by, so the splatter's edges stay sharp, and otherwise the soft fade the PSD
 * gives the background. The text box is a soft fade of its own. The bars are
 * gold on every pair, so their pixels say nothing and are skipped.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { crc32, deflateSync, inflateSync } from "node:zlib";

const WIDTH = 3264;
const HEIGHT = 4440;
/** The pairs the recipe renders: between them, every colour once or more. */
const PAIRS = ["WB", "UR", "BG"] as const;
/** The least squared distance between two colours that tells them apart. */
const MIN_CONTRAST = 900;
/** How far, in pixels, a splatter's own edge reaches for its share. */
const REACH = 12;
/** The PSD's soft fades: where each starts and ends. */
const BACKGROUND_FADE = { from: 1338, to: 1922 };
const TEXT_BOX_FADE = { from: 1408, to: 1939 };

const raw = new URL("../../.psd-export/sketch/raw/", import.meta.url);
const masks = new URL("./regular/masks/", import.meta.url);
const target = new URL("rightHalf.png", masks);

/** The RGBA pixels of an 8-bit RGB or RGBA PNG the size of the sheet. */
function readPng(path: string, folder = raw): Uint8Array {
  const file = readFileSync(new URL(path, folder));
  const data: Buffer[] = [];
  let channels = 0;
  for (let at = 8; at < file.length;) {
    const length = file.readUInt32BE(at);
    const type = file.toString("latin1", at + 4, at + 8);
    const body = file.subarray(at + 8, at + 8 + length);
    if (type === "IHDR") {
      channels = { 2: 3, 6: 4 }[body[9] ?? 0] ?? 0;
      if (
        body.readUInt32BE(0) !== WIDTH ||
        body.readUInt32BE(4) !== HEIGHT ||
        body[8] !== 8 ||
        body[12] !== 0 ||
        channels === 0
      ) {
        throw new Error(`${path}: not an 8-bit RGB(A) sheet`);
      }
    } else if (type === "IDAT") {
      data.push(body);
    }
    at += length + 12;
  }
  const lines = inflateSync(Buffer.concat(data));
  const stride = WIDTH * channels;
  const out = new Uint8Array(WIDTH * HEIGHT * 4).fill(255);
  let above = new Uint8Array(stride);
  for (let y = 0; y < HEIGHT; y++) {
    const start = y * (stride + 1);
    const filter = lines[start];
    const line = new Uint8Array(stride);
    for (let i = 0; i < stride; i++) {
      const left = i < channels ? 0 : (line[i - channels] ?? 0);
      const up = above[i] ?? 0;
      const corner = i < channels ? 0 : (above[i - channels] ?? 0);
      let guess = 0;
      if (filter === 1) {
        guess = left;
      } else if (filter === 2) {
        guess = up;
      } else if (filter === 3) {
        guess = (left + up) >> 1;
      } else if (filter === 4) {
        const toLeft = Math.abs(up - corner);
        const toUp = Math.abs(left - corner);
        const toCorner = Math.abs(left + up - 2 * corner);
        if (toLeft <= toUp && toLeft <= toCorner) {
          guess = left;
        } else {
          guess = toUp <= toCorner ? up : corner;
        }
      }
      line[i] = (lines[start + 1 + i] ?? 0) + guess;
    }
    for (let x = 0; x < WIDTH; x++) {
      for (let c = 0; c < channels; c++) {
        out[(y * WIDTH + x) * 4 + c] = line[x * channels + c] ?? 0;
      }
    }
    above = line;
  }
  return out;
}

/** White pixels, as opaque as `alpha` says. */
function writePng(alpha: Uint8Array): Buffer {
  const lines = Buffer.alloc(HEIGHT * (WIDTH * 2 + 1));
  for (let y = 0; y < HEIGHT; y++) {
    const start = y * (WIDTH * 2 + 1);
    // Sub: each pixel less the one before it, and white less white is 0.
    lines[start] = 1;
    lines[start + 1] = 255;
    let before = 0;
    for (let x = 0; x < WIDTH; x++) {
      const value = alpha[y * WIDTH + x] ?? 0;
      lines[start + 2 + x * 2] = value - before;
      before = value;
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(WIDTH, 0);
  header.writeUInt32BE(HEIGHT, 4);
  // 8-bit grey with alpha.
  header.set([8, 4], 8);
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
    ...chunk("IDAT", deflateSync(lines, { level: 9 })),
    ...chunk("IEND", Buffer.alloc(0)),
  ]);
}

/** Whether `mask`, one of the frame's own, covers a pixel. */
function covers(mask: string): (i: number) => boolean {
  const pixels = readPng(`${mask}.png`, masks);
  return (i) => (pixels[i * 4 + 3] ?? 0) > 0;
}

const inTextBox = covers("rules");
const inBars = covers("titleAndType");

/** `along / apart` is the second colour's share, once `apart` is not 0. */
const along = new Float32Array(WIDTH * HEIGHT);
const apart = new Float32Array(WIDTH * HEIGHT);
const isKnown = (i: number) => (apart[i] ?? 0) > 0;

/** Adds what `pairFolder`'s renders say, where nothing before them did. */
function solve(
  pairFolder: string,
  colorFolder: string,
  within: (i: number) => boolean = () => true,
) {
  const before = apart.slice();
  for (const pair of PAIRS) {
    const mixed = readPng(`${pairFolder}/${pair}.png`);
    const a = readPng(`${colorFolder}/${pair.charAt(0).toLowerCase()}.png`);
    const b = readPng(`${colorFolder}/${pair.charAt(1).toLowerCase()}.png`);
    const isOpaque = (at: number) =>
      [a, b, mixed].every((pixels) => (pixels[at + 3] ?? 0) >= 250);
    for (let i = 0; i < along.length; i++) {
      const at = i * 4;
      if (
        before[i] ||
        !within(i) ||
        inTextBox(i) ||
        inBars(i) ||
        !isOpaque(at)
      ) {
        continue;
      }
      let dot = 0;
      let square = 0;
      for (let c = at; c < at + 3; c++) {
        const from = a[c] ?? 0;
        const step = (b[c] ?? 0) - from;
        dot += ((mixed[c] ?? 0) - from) * step;
        square += step * step;
      }
      if (square > MIN_CONTRAST) {
        along[i] = (along[i] ?? 0) + dot;
        apart[i] = (apart[i] ?? 0) + square;
      }
    }
  }
}

// The crown covers the background around the pinlines, and the splatter is
// drawn for it there, so it comes before the background's plain fade.
solve("pair", "base", covers("pinlines"));
solve("crownPair", "crown");
solve("pair", "base");

/** The nearest pixel whose share is known, by a two-pass distance sweep. */
const near = new Int32Array(WIDTH * HEIGHT).fill(-1);
const distance = (i: number, from: number) =>
  from < 0
    ? Infinity
    : Math.hypot(
        (i % WIDTH) - (from % WIDTH),
        Math.floor(i / WIDTH) - Math.floor(from / WIDTH),
      );
for (let i = 0; i < near.length; i++) {
  if (isKnown(i)) {
    near[i] = i;
  }
}
for (const step of [1, -1]) {
  for (
    let i = step === 1 ? 0 : near.length - 1;
    i >= 0 && i < near.length;
    i += step
  ) {
    if (isKnown(i)) {
      continue;
    }
    let best = distance(i, near[i] ?? -1);
    for (const beside of [
      i - step,
      i - step * WIDTH,
      i - step * WIDTH - 1,
      i - step * WIDTH + 1,
    ]) {
      const from = near[beside] ?? -1;
      const reach = distance(i, from);
      if (reach <= REACH && reach < best) {
        near[i] = from;
        best = reach;
      }
    }
  }
}

const alpha = new Uint8Array(WIDTH * HEIGHT);
for (let i = 0; i < alpha.length; i++) {
  const from = inTextBox(i) ? -1 : (near[i] ?? -1);
  const fade = inTextBox(i) ? TEXT_BOX_FADE : BACKGROUND_FADE;
  const share =
    from >= 0
      ? (along[from] ?? 0) / (apart[from] ?? 1)
      : ((i % WIDTH) - fade.from) / (fade.to - fade.from);
  alpha[i] = Math.round(255 * Math.min(1, Math.max(0, share)));
}
const png = writePng(alpha);
writeFileSync(target, png);
console.log(`${fileURLToPath(target)}: ${String(png.length >> 10)} KB`);
