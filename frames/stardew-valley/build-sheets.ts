/*
 * Builds the sheets the PSD does not draw, from `base/frame.png` (its
 * `R Frame`). Run it after that changes, and commit them all:
 *
 *     node frames/stardew-valley/build-sheets.ts
 *
 * A PSD re-export (`psd-recipe.json`) leaves these sheets as they are.
 *
 * - `medium/frame.png`: the PSD draws three heights (`R`, `S` and `XS Frame`),
 *   but the Secret Lair prints a fourth, between `R` and `S`: The Welcoming
 *   Committee's type line sits 110 px (10 art pixels) below Rites of
 *   Flourishing's. The PSD's own heights are one sheet cut in two: rows above
 *   the type line as they are, the type line and the rules box's top border
 *   moved down, and from there on the base sheet's own rows, as the rules
 *   box's middle is the same on every row. Built this way from the base
 *   sheet, `S` comes out the same as the PSD's export in every pixel that is
 *   not fully transparent, so this one is built the same way.
 *
 * - `textless/frame.png` and `textless/creature/frame.png`: no rules box, and
 *   the title bar again as the type line, with the cost's divider before the
 *   set symbol. Without power and toughness the bar ends where the rules box
 *   did; with them it sits higher, and the P/T hangs from it on a tab drawn
 *   like the true name's under the title (`nickname/nickname.png`), where the
 *   P/T plate usually goes. The divider is painted in rather than drawn by
 *   the layout, as the two sheets put it at different heights.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { deflateSync, inflateSync } from "node:zlib";

/** How far below the base sheet the medium height's type line sits. */
const MEDIUM_OFFSET = 110;
/** The base sheet's `Typebox` and `Rulesbox` tops, from the PSD's layers. */
const TYPE_TOP = 1629;
const RULES_TOP = 1882;
/** The row after the rules box's bottom border. */
const RULES_END = 2604;
/** The title bar's rows on the base sheet, and its tan's first. */
const TITLE_TOP = 196;
const TITLE_END = 416;
const TITLE_TAN_TOP = 251;
/** An art pixel. */
const PX = 11;
/**
 * The P/T tab on the textless creature sheet, where the P/T plate goes on the
 * others (`ptImage` in `boxes.ts`), one character an art pixel: the true
 * name's tab, as wide as the plate. Its top is open, so it opens out of the
 * bar above it, and its sides step in to a rounded bottom. Inside, as on the
 * plate, a bevel rings the tan, an art pixel in from each of its corners, and
 * the tan is 8 art pixels tall, as the plate's is. Kept in step with the `pt`
 * box of `textlessCreatureBoxes` in `boxes.ts`.
 */
const PT_TAB = { x: 1586, y: 2483 };
const PT_TAB_ART = [
  `abc${"d".repeat(26)}cba`,
  `abcdd${"e".repeat(22)}ddcba`,
  ...Array.from({ length: 6 }, () => `abcd${"e".repeat(24)}dcba`),
  `abcdd${"e".repeat(22)}ddcba`,
  `abbc${"d".repeat(24)}cbba`,
  ` abb${"c".repeat(24)}bba `,
  `  a${"b".repeat(26)}a  `,
  `   ${"a".repeat(26)}   `,
];
/**
 * The true name's tab's colors, its outline, two borders and tan, and the
 * plate's bevel.
 */
const PT_TAB_COLORS: Record<string, readonly number[]> = {
  a: [0x63, 0x15, 0x16],
  b: [0xeb, 0x83, 0x2d],
  c: [0xce, 0x61, 0x2b],
  d: [0xda, 0x80, 0x4b],
  e: [0xf5, 0xc0, 0x7c],
};
/**
 * Where the textless sheets put the title bar as the type line: ending where
 * the rules box did, or, on the creature sheet, with its last row, the dark
 * outline, where the P/T tab starts, as the true name's tab sits on the title
 * bar's. Kept in step with `textlessBoxes` in `boxes.ts`.
 */
const TEXTLESS_BAR_TOP = RULES_END - (TITLE_END - TITLE_TOP);
const TEXTLESS_CREATURE_BAR_TOP = PT_TAB.y - (TITLE_END - TITLE_TOP - PX);
/**
 * The divider before the set symbol, as the cost's (`manaDivider` in
 * `index.ts`): a light strip the tan's height and a dark one beside it from
 * the bevel above to the bevel below.
 */
const SET_DIVIDER = [
  { x: 1796, top: 0, height: 110, color: [0xdc, 0x7f, 0x45] },
  { x: 1807, top: -11, height: 132, color: [0x9e, 0x41, 0x23] },
] as const;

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

function read(path: string): Image {
  return readPng(readFileSync(new URL(path, import.meta.url)));
}

function write(path: string, image: Image): void {
  const target = new URL(path, import.meta.url);
  writeFileSync(target, writePng(image));
  console.log(`wrote ${fileURLToPath(target)}`);
}

const base = read("./base/frame.png");
const stride = base.width * 4;

function copyRow(to: Buffer, toY: number, fromY: number): void {
  base.pixels.copy(to, toY * stride, fromY * stride, (fromY + 1) * stride);
}

function clearRows(to: Buffer, from: number, end: number): void {
  to.fill(0, from * stride, end * stride);
}

function medium(): Image {
  const pixels = Buffer.from(base.pixels);
  // From the base sheet's type line to the end of the moved rules-box border:
  // clear where the type line was, and the base sheet's rows higher.
  for (let y = TYPE_TOP; y < RULES_TOP + MEDIUM_OFFSET; y++) {
    const from = y - MEDIUM_OFFSET;
    if (from < TYPE_TOP) {
      clearRows(pixels, y, y + 1);
    } else {
      copyRow(pixels, y, from);
    }
  }
  return { ...base, pixels };
}

/** Paints `over` onto `pixels` at `x`, `y`, alpha over. */
function paint(pixels: Buffer, over: Image, x: number, y: number): void {
  for (let row = 0; row < over.height; row++) {
    for (let col = 0; col < over.width; col++) {
      const from = (row * over.width + col) * 4;
      const to = ((y + row) * base.width + x + col) * 4;
      const alpha = (over.pixels[from + 3] ?? 0) / 255;
      const under = (pixels[to + 3] ?? 0) / 255;
      const out = alpha + under * (1 - alpha);
      for (let c = 0; c < 3; c++) {
        pixels[to + c] =
          out === 0
            ? 0
            : Math.round(
                ((over.pixels[from + c] ?? 0) * alpha +
                  (pixels[to + c] ?? 0) * under * (1 - alpha)) /
                  out,
              );
      }
      pixels[to + 3] = Math.round(out * 255);
    }
  }
}

function solid(width: number, height: number, rgb: readonly number[]): Image {
  const pixels = Buffer.alloc(width * height * 4);
  for (let at = 0; at < pixels.length; at += 4) {
    pixels.set([...rgb, 255], at);
  }
  return { width, height, pixels };
}

/** The base sheet without its type line or rules box, and the title bar at
 * `barTop` in their place. */
function textless(barTop: number): Image {
  const pixels = Buffer.from(base.pixels);
  clearRows(pixels, TYPE_TOP, RULES_END);
  for (let y = TITLE_TOP; y < TITLE_END; y++) {
    copyRow(pixels, barTop + y - TITLE_TOP, y);
  }
  const tanTop = barTop + TITLE_TAN_TOP - TITLE_TOP;
  for (const strip of SET_DIVIDER) {
    paint(
      pixels,
      solid(11, strip.height, strip.color),
      strip.x,
      tanTop + strip.top,
    );
  }
  return { ...base, pixels };
}

/** Draws `art`, a character an art pixel, in `colors`; a space is clear. */
function pixelArt(
  art: readonly string[],
  colors: Record<string, readonly number[]>,
): Image {
  const width = (art[0]?.length ?? 0) * PX;
  const height = art.length * PX;
  const pixels = Buffer.alloc(width * height * 4);
  art.forEach((line, row) => {
    for (let col = 0; col < line.length; col++) {
      const color = colors[line.charAt(col)];
      if (!color) {
        continue;
      }
      for (let y = row * PX; y < (row + 1) * PX; y++) {
        for (let x = col * PX; x < (col + 1) * PX; x++) {
          pixels.set([...color, 255], (y * width + x) * 4);
        }
      }
    }
  });
  return { width, height, pixels };
}

function textlessCreature(): Image {
  const sheet = textless(TEXTLESS_CREATURE_BAR_TOP);
  paint(sheet.pixels, pixelArt(PT_TAB_ART, PT_TAB_COLORS), PT_TAB.x, PT_TAB.y);
  return sheet;
}

write("./medium/frame.png", medium());
write("./textless/frame.png", textless(TEXTLESS_BAR_TOP));
write("./textless/creature/frame.png", textlessCreature());
