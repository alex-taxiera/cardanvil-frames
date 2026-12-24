/*
 * Brings the PSD's art closer to a printed Expedition: adds the black line
 * around the art and the text box's bevel, which the PSD leaves out, greys the
 * text box and the colourless land's pinline, and lightens the stone. Export the recipe first, then run this
 * before the assets:
 *
 *     pnpm psd export frames/battle-for-zendikar-expedition/psd-recipe.json --psd <file>
 *     node frames/battle-for-zendikar-expedition/build-print.ts
 *     pnpm psd assets frames/battle-for-zendikar-expedition/psd-recipe.json
 *
 * It reads each `raw/base/<colour>.png` and writes `raw/print/<colour>.png`,
 * which the recipe takes its sheets and masks from. Name colours to build only
 * those.
 *
 * The line is measured on eight printed cards (EXP 2, 13, 14, 19, 21, 22, 26 and
 * 43), and so are the box's grey and the stone's colour, less the scans' lifted
 * black. The box's opacity already matches. The bevel is built
 * like the one on the translucent text box of the same author's Kaladesh
 * Inventions template (`masterpiece.psd`), dark along the top and right and
 * light along the left and bottom, with its strength and fade taken from print.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { crc32, deflateSync, inflateSync } from "node:zlib";

const COLORS = ["w", "u", "b", "r", "g", "m", "a", "c", "l"];
const WIDTH = 3264;
const HEIGHT = 4440;
/** How far the black line reaches into the art, in pixels. */
const LINE = 11;
/** Around the art's opening, with its soft edge. Right and bottom are outside. */
const ART = { left: 350, top: 580, right: 2914, bottom: 2602 };
/** The translucent text box. Right and bottom are outside. */
const TEXT_BOX = { left: 356, top: 2622, right: 2908, bottom: 3524 };
/** The text box's grey on a printed card, and its opacity in the PSD, of 255. */
const BOX = { shade: 230, alpha: 191 };
/** What takes the PSD's stone to the printed one: red, green and blue. */
const STONE = [1.14, 1.18, 1.23];
/** A colourless land's pinline: the PSD's taupe, and the grey of EXP 43. */
const LAND_PINLINE = { psd: [174, 151, 135], print: [210, 208, 204] };
/**
 * How opaque the bevel's black and white sides are at the pinline, how far each
 * reaches into the box, and over how many of those pixels it fades out.
 */
const BEVEL = {
  dark: { opacity: 0.5, width: 16 },
  light: { opacity: 0.35, width: 12 },
  fade: 8,
};

const raw = new URL(
  "../../.psd-export/battle-for-zendikar-expedition/raw/",
  import.meta.url,
);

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

/** How black each pixel of the art's opening is, from 0 to 1. */
function drawLine(pixels: Uint8Array): Float32Array {
  const cover = new Float32Array(WIDTH * HEIGHT);
  const isPinline = (x: number, y: number) =>
    at(pixels, (y * WIDTH + x) * 4 + 3) >= 128;
  const reach = LINE + 1;
  for (let y = ART.top; y < ART.bottom; y++) {
    for (let x = ART.left; x < ART.right; x++) {
      const isEdge =
        isPinline(x, y) &&
        !(
          isPinline(x - 1, y) &&
          isPinline(x + 1, y) &&
          isPinline(x, y - 1) &&
          isPinline(x, y + 1)
        );
      if (!isEdge) {
        continue;
      }
      for (let dy = -reach; dy <= reach; dy++) {
        for (let dx = -reach; dx <= reach; dx++) {
          const i = (y + dy) * WIDTH + x + dx;
          const black = clamp(LINE + 0.5 - Math.hypot(dx, dy));
          cover[i] = Math.max(at(cover, i), black);
        }
      }
    }
  }
  return cover;
}

/** Lays a grey `shade`, as opaque as `opacity`, under a pixel, or over it. */
function paint(
  pixels: Uint8Array,
  i: number,
  { shade, opacity }: { shade: number; opacity: number },
  where: "under" | "over",
) {
  const before = at(pixels, i * 4 + 3) / 255;
  const after = before + opacity * (1 - before);
  if (opacity === 0 || after === 0) {
    return;
  }
  const kept = where === "under" ? before : before * (1 - opacity);
  for (let c = i * 4; c < i * 4 + 3; c++) {
    const mixed = at(pixels, c) * kept + shade * (after - kept);
    pixels[c] = Math.round(mixed / after);
  }
  pixels[i * 4 + 3] = Math.round(after * 255);
}

/** The bevel at a pixel of the text box. Its sides meet in mitred corners. */
function bevelAt(x: number, y: number) {
  const toDark = Math.min(y - TEXT_BOX.top, TEXT_BOX.right - 1 - x);
  const toLight = Math.min(x - TEXT_BOX.left, TEXT_BOX.bottom - 1 - y);
  const strength = (side: { opacity: number; width: number }, to: number) =>
    side.opacity * clamp((side.width - to - 0.5) / BEVEL.fade);
  const darkShare = clamp((toLight - toDark) / Math.SQRT2 + 0.5);
  const dark = darkShare * strength(BEVEL.dark, toDark);
  const light = (1 - darkShare) * strength(BEVEL.light, toLight);
  const opacity = dark + light;
  return { shade: opacity === 0 ? 0 : (255 * light) / opacity, opacity };
}

/**
 * The stone and the black around it: all that joins the sheet's corner without
 * crossing a pinline, which is where the white and blue sheets differ.
 */
function findStone(): Uint8Array {
  const white = new Uint32Array(whiteSheet.buffer);
  const blue = new Uint32Array(blueSheet.buffer);
  const stone = new Uint8Array(WIDTH * HEIGHT);
  const queue = [0];
  for (let i = queue.pop(); i !== undefined; i = queue.pop()) {
    if (at(stone, i) === 1 || at(white, i) !== at(blue, i)) {
      continue;
    }
    stone[i] = 1;
    const x = i % WIDTH;
    if (x > 0) {
      queue.push(i - 1);
    }
    if (x < WIDTH - 1) {
      queue.push(i + 1);
    }
    if (i >= WIDTH) {
      queue.push(i - WIDTH);
    }
    if (i < WIDTH * (HEIGHT - 1)) {
      queue.push(i + WIDTH);
    }
  }
  return stone;
}

/** Greys a land's pinline, by how much of each pixel the pinline covers. */
function greyLandPinline(pixels: Uint8Array) {
  for (let i = 0; i < pixels.length; i += 4) {
    // White's pinline is 252 red and blue's is 0; all else is the same in both.
    const cover = clamp((at(whiteSheet, i) - at(blueSheet, i)) / 252);
    for (let c = 0; c < 3 && cover > 0; c++) {
      const change = at(LAND_PINLINE.print, c) - at(LAND_PINLINE.psd, c);
      pixels[i + c] = Math.min(255, at(pixels, i + c) + cover * change);
    }
  }
}

const whiteSheet = readPng("base/w.png");
const blueSheet = readPng("base/u.png");
const stone = findStone();
const named = process.argv.slice(2);
mkdirSync(new URL("print/", raw), { recursive: true });
for (const color of named.length > 0 ? named : COLORS) {
  const pixels = readPng(`base/${color}.png`);
  const line = drawLine(pixels);
  if (color === "l") {
    greyLandPinline(pixels);
  }
  for (let i = 0; i < stone.length; i++) {
    if (at(stone, i) === 1) {
      for (const [c, gain] of STONE.entries()) {
        pixels[i * 4 + c] = Math.min(255, at(pixels, i * 4 + c) * gain);
      }
    }
  }
  for (let y = ART.top; y < ART.bottom; y++) {
    for (let x = ART.left; x < ART.right; x++) {
      const i = y * WIDTH + x;
      paint(pixels, i, { shade: 0, opacity: at(line, i) }, "under");
    }
  }
  for (let y = TEXT_BOX.top; y < TEXT_BOX.bottom; y++) {
    for (let x = TEXT_BOX.left; x < TEXT_BOX.right; x++) {
      const i = y * WIDTH + x;
      // The box's own pixels, not the pinline's where it overlaps the corners.
      if (at(pixels, i * 4 + 3) === 255) {
        continue;
      }
      if (at(pixels, i * 4 + 3) <= BOX.alpha) {
        pixels.fill(BOX.shade, i * 4, i * 4 + 3);
      }
      paint(pixels, i, bevelAt(x, y), "over");
    }
  }
  writeFileSync(new URL(`print/${color}.png`, raw), writePng(pixels));
  console.log(`print/${color}.png`);
}
