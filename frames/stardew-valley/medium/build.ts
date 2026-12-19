/*
 * Builds `frame.png`, the `medium` rules-box height, from `../base/frame.png`.
 * Run it after the base sheet changes, and commit both:
 *
 *     node frames/stardew-valley/medium/build.ts
 *
 * The PSD draws three heights (`R`, `S` and `XS Frame`, see
 * `../psd-recipe.json`), but the Secret Lair prints a fourth, between `R` and
 * `S`: The Welcoming Committee's type line sits 110 px (10 art pixels) below
 * Rites of Flourishing's. This sheet is that height, and nothing exports it
 * from the PSD, so a re-export leaves it as it is.
 *
 * The PSD's own heights are one sheet cut in two: rows above the type line as
 * they are, the type line and the rules box's top border moved down, and from
 * there on the base sheet's own rows, as the rules box's middle is the same
 * on every row. Built this way from the base sheet, `S` comes out the same
 * as the PSD's export in every pixel that is not fully transparent, so this
 * one is built the same way.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { deflateSync, inflateSync } from "node:zlib";

/** How far below the base sheet this height's type line sits. */
const OFFSET = 110;
/** The base sheet's `Typebox` and `Rulesbox` tops, from the PSD's layers. */
const TYPE_TOP = 1629;
const RULES_TOP = 1882;

const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

interface Image {
  width: number;
  height: number;
  /** RGBA, 4 bytes a pixel, row after row. */
  pixels: Buffer;
}

/** Reads an 8-bit RGBA, non-interlaced PNG, as the PSD export writes them. */
function readPng(file: Buffer): Image {
  if (!file.subarray(0, 8).equals(SIGNATURE)) {
    throw new Error("not a PNG");
  }
  let width = 0;
  let height = 0;
  const data: Buffer[] = [];
  for (let at = 8; at < file.length;) {
    const length = file.readUInt32BE(at);
    const type = file.toString("ascii", at + 4, at + 8);
    const body = file.subarray(at + 8, at + 8 + length);
    if (type === "IHDR") {
      width = body.readUInt32BE(0);
      height = body.readUInt32BE(4);
      const [depth, color, , , interlace] = body.subarray(8);
      if (depth !== 8 || color !== 6 || interlace !== 0) {
        throw new Error("expected an 8-bit RGBA, non-interlaced PNG");
      }
    } else if (type === "IDAT") {
      data.push(body);
    }
    at += 12 + length;
  }

  const raw = inflateSync(Buffer.concat(data));
  const stride = width * 4;
  const pixels = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    const out = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= 4 ? (pixels[out + x - 4] ?? 0) : 0;
      const b = y > 0 ? (pixels[out - stride + x] ?? 0) : 0;
      const c = x >= 4 && y > 0 ? (pixels[out - stride + x - 4] ?? 0) : 0;
      const value = line[x] ?? 0;
      let predicted: number;
      switch (filter) {
        case 0:
          predicted = 0;
          break;
        case 1:
          predicted = a;
          break;
        case 2:
          predicted = b;
          break;
        case 3:
          predicted = (a + b) >> 1;
          break;
        case 4: {
          const p = a + b - c;
          const pa = Math.abs(p - a);
          const pb = Math.abs(p - b);
          const pc = Math.abs(p - c);
          predicted = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
          break;
        }
        default:
          throw new Error(`unknown PNG filter ${String(filter)}`);
      }
      pixels[out + x] = (value + predicted) & 0xff;
    }
  }
  return { width, height, pixels };
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  return c >>> 0;
});

function crc32(bytes: Buffer): number {
  let c = 0xffffffff;
  for (const byte of bytes) {
    c = (CRC_TABLE[(c ^ byte) & 0xff] ?? 0) ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, body: Buffer): Buffer {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(body.length, 0);
  head.write(type, 4, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), body])), 0);
  return Buffer.concat([head, body, crc]);
}

/** Writes RGBA as a PNG, each row filtered against the row above. */
function writePng({ width, height, pixels }: Image): Buffer {
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 2; // Up: the frame's rows mostly repeat.
    for (let x = 0; x < stride; x++) {
      const above = y > 0 ? (pixels[(y - 1) * stride + x] ?? 0) : 0;
      raw[y * (stride + 1) + 1 + x] =
        ((pixels[y * stride + x] ?? 0) - above) & 0xff;
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([
    SIGNATURE,
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const base = readPng(
  readFileSync(new URL("../base/frame.png", import.meta.url)),
);
const stride = base.width * 4;
const pixels = Buffer.from(base.pixels);
// From the base sheet's type line to the end of the moved rules-box border:
// clear where the type line was, and the base sheet's rows OFFSET higher.
for (let y = TYPE_TOP; y < RULES_TOP + OFFSET; y++) {
  const from = y - OFFSET;
  if (from < TYPE_TOP) {
    pixels.fill(0, y * stride, (y + 1) * stride);
  } else {
    base.pixels.copy(pixels, y * stride, from * stride, (from + 1) * stride);
  }
}

const target = new URL("./frame.png", import.meta.url);
writeFileSync(target, writePng({ ...base, pixels }));
console.log(`wrote ${fileURLToPath(target)}`);
