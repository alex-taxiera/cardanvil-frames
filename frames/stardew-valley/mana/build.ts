/*
 * Builds `stardew-valley-mana.ttf`, the frame's mana symbols, from the pixel
 * art below. Run it after changing the art, and commit both:
 *
 *     node frames/stardew-valley/mana/build.ts
 *
 * The font is layered, the way Manadings is: each symbol is a disc (`o`), the
 * coin's dark edge below it (`s`) and an icon, drawn one on another, each in a
 * color of the frame's choosing (see `manaSymbols.font` in `../index.ts`).
 *
 * Every glyph is drawn on one grid of 50 font units, 19 to the em. The face is
 * a disc 15 pixels across, its edge two more below, and each glyph advances
 * 17. An icon keeps to the 13 x 13 inside the disc, so at least a pixel of the
 * disc's color shows all round it, as on the Stardew Valley Secret Lair cards.
 *
 * The icons are redrawn after those cards' symbols. The digits, X, Y and Z
 * are RRDome's, from the frame's "Stardew Valley" font (see
 * `../font/readme.txt`), each drawn as it is there, scaled up whole until it
 * fills the inside of the disc.
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const UNIT = 50;
const UNITS_PER_EM = 19 * UNIT;
const ADVANCE = 17 * UNIT;
const ASCENT = 800;
const DESCENT = 150;
/** Where the face's first column and top row start, in font units. */
const FACE_LEFT = UNIT;
const FACE_TOP = 700;
const FACE = 15;

/** One pixel row per string, top first: `#` is drawn, anything else is not. */
type Art = readonly string[];

/** The disc, as each row's first and last pixel. */
const DISC_ROWS: readonly (readonly [number, number])[] = [
  [5, 9],
  [3, 11],
  [2, 12],
  [1, 13],
  [1, 13],
  [0, 14],
  [0, 14],
  [0, 14],
  [0, 14],
  [0, 14],
  [1, 13],
  [1, 13],
  [2, 12],
  [3, 11],
  [5, 9],
];

function inDisc(x: number, y: number): boolean {
  const row = DISC_ROWS[y];
  return row !== undefined && x >= row[0] && x <= row[1];
}

/** Inside the disc by a pixel: the disc's color shows on all four sides. */
function insideDisc(x: number, y: number): boolean {
  return (
    inDisc(x, y) &&
    inDisc(x - 1, y) &&
    inDisc(x + 1, y) &&
    inDisc(x, y - 1) &&
    inDisc(x, y + 1)
  );
}

const disc: Art = Array.from({ length: FACE }, (_, y) =>
  Array.from({ length: FACE }, (_, x) => (inDisc(x, y) ? "#" : ".")).join(""),
);

/** The coin's edge: the disc two pixels lower, where the disc does not cover it. */
const edge: Art = Array.from({ length: FACE + 2 }, (_, y) =>
  Array.from({ length: FACE }, (_, x) =>
    inDisc(x, y - 2) && !inDisc(x, y) ? "#" : ".",
  ).join(""),
);

/** The icons, each on the 15 x 15 face. */
const icons: Record<string, Art> = {
  w: [
    "...............",
    ".......#.......",
    "......#........",
    "......##..#....",
    "...##..#.##....",
    "....######.....",
    ".....#####.##..",
    ".#.#########.#.", // middle
    "..##.#####.....",
    ".....######....",
    "....##.#..##...",
    "....#..##......",
    "........#......",
    ".......#.......",
    "...............",
  ],
  u: [
    "...............",
    "...............",
    "........#......",
    ".......#.......",
    "......###......",
    "......###......",
    ".....#####.....",
    ".....#####.....",
    "....#####.#....",
    "....#####.#....",
    "....#######....",
    ".....#####.....",
    "......###......",
    "...............",
    "...............",
  ],
  b: [
    "...............",
    "...............",
    "....#######....",
    "...#########...",
    "..###########..",
    "..###########..",
    "..##...#...##..",
    "..##...#...##..",
    "...####.####...",
    "....###.###....",
    ".....#####.....",
    ".....#.#.#.....",
    ".....#####.....",
    "...............",
    "...............",
  ],
  r: [
    "...............",
    "...............",
    ".....#####.....",
    "....#....##....",
    "...#....#.##...",
    "...........##..",
    ".......#...##..",
    ".....##..#.##..",
    "....###.####...",
    "...##########..",
    "...#######.....",
    "....####..#....",
    ".....####......",
    "...............",
    "...............",
  ],
  g: [
    "...............",
    "......###......",
    ".....######....",
    "...#########...",
    "..##########...",
    "..######.####..",
    "..####.###.###.",
    ".###.####.####.",
    ".####.####.##..",
    "..##.####......",
    "......###......",
    "......###......",
    "....#######....",
    "......#.#......",
    "...............",
  ],
  c: [
    "...............",
    ".......#.......",
    "......###......",
    "......###......",
    ".....##.##.....",
    "....##...##....",
    "..###.....###..",
    ".###.......###.",
    "..###.....###..",
    "....##...##....",
    ".....##.##.....",
    "......###......",
    "......###......",
    ".......#.......",
    "...............",
  ],
  t: [
    "...............",
    "...............",
    "...............",
    ".....####......",
    "...########.#..",
    "...##########..",
    "..####..#####..",
    "..###....####..",
    "..###...#####..",
    "..###..........",
    "...###.........",
    "...####........",
    "....####.......",
    ".....##........",
    "...............",
  ],
};

/** Untap is tap turned half round. */
icons.q = [...(icons.t ?? [])]
  .reverse()
  .map((row) => Array.from(row).reverse().join(""));

/** RRDome's digits and letters, from the "Stardew Valley" font. */
const letters: Record<string, Art> = {
  "0": [
    ".###.",
    "#...#",
    "#...#",
    "#...#",
    "#...#",
    "#...#",
    "#...#",
    "#...#",
    ".###.",
  ],
  "1": [
    ".##..",
    "#.#..",
    "..#..",
    "..#..",
    "..#..",
    "..#..",
    "..#..",
    "..#..",
    "#####",
  ],
  "2": [
    ".###.",
    "#...#",
    "....#",
    "....#",
    "...#.",
    "..#..",
    ".#...",
    "#....",
    "#####",
  ],
  "3": [
    ".###..",
    "#...#.",
    "....#.",
    "..##..",
    "....#.",
    ".....#",
    ".....#",
    "#...#.",
    ".###..",
  ],
  "4": ["#..#", "#..#", "#..#", "#..#", ".###", "...#", "...#", "...#", "...#"],
  "5": [
    "#####",
    "#....",
    "#....",
    ".###.",
    "....#",
    "....#",
    "....#",
    "#..#.",
    ".##..",
  ],
  "6": [
    ".####.",
    "#....#",
    "#.....",
    "#.....",
    "#####.",
    "#....#",
    "#....#",
    "#...#.",
    ".###..",
  ],
  "7": [
    "#####",
    "....#",
    "...#.",
    "...#.",
    "..#..",
    "..#..",
    ".#...",
    ".#...",
    ".#...",
  ],
  "8": [
    ".###.",
    "#...#",
    "#...#",
    ".###.",
    "#...#",
    "#...#",
    "#...#",
    "#...#",
    ".###.",
  ],
  "9": [
    ".###.",
    "#...#",
    "#...#",
    "#...#",
    ".####",
    "....#",
    "....#",
    "#...#",
    ".###.",
  ],
  X: [
    "#.....#",
    "#.....#",
    ".#...#.",
    "..#.#..",
    "...#...",
    "..#.#..",
    ".#...#.",
    "#.....#",
    "#.....#",
    "#.....#",
  ],
  Y: [
    "#.....#",
    "#.....#",
    ".#...#.",
    ".#...#.",
    "..#.#..",
    "...#...",
    "...#...",
    "...#...",
    "...#...",
    "...#...",
  ],
  Z: [
    "#######",
    "......#",
    ".....#.",
    "....#..",
    "...#...",
    "..#....",
    ".#.....",
    "#......",
    "#......",
    "#######",
  ],
};

/* ------------------------------------------------------------------------ */
/* Pixels to outlines.                                                       */
/* ------------------------------------------------------------------------ */

interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** Where art is drawn: its pixels' size and its top left, in face pixels. */
interface Placement {
  size: number;
  left: number;
  top: number;
}

const ON_FACE: Placement = { size: 1, left: 0, top: 0 };

/**
 * The art's pixels as rectangles in font units: each row's runs, a run merged
 * with the same run in the rows below it.
 */
function rects(art: Art, { size, left, top }: Placement = ON_FACE): Rect[] {
  const width = art[0]?.length ?? 0;
  for (const row of art) {
    if (row.length !== width) {
      throw new Error(
        `Rows of ${String(width)} and ${String(row.length)} pixels: "${row}"`,
      );
    }
  }
  const unit = size * UNIT;
  const x = (column: number) =>
    Math.round(FACE_LEFT + left * UNIT + column * unit);
  const y = (row: number) => Math.round(FACE_TOP - top * UNIT - row * unit);
  const open = new Map<string, Rect>();
  const done: Rect[] = [];
  art.forEach((line, row) => {
    const runs = new Set<string>();
    for (const match of line.matchAll(/#+/g)) {
      const from = match.index;
      const to = from + match[0].length;
      const key = `${String(from)}:${String(to)}`;
      runs.add(key);
      const rect = open.get(key);
      if (rect) {
        rect.y0 = y(row + 1);
      } else {
        open.set(key, { x0: x(from), x1: x(to), y0: y(row + 1), y1: y(row) });
      }
    }
    for (const [key, rect] of open) {
      if (!runs.has(key)) {
        done.push(rect);
        open.delete(key);
      }
    }
  });
  return [...done, ...open.values()];
}

/** An icon's outlines, once it is checked to keep inside the disc. */
function icon(name: string, art: Art): Rect[] {
  art.forEach((line, y) => {
    for (const match of line.matchAll(/#/g)) {
      if (!insideDisc(match.index, y)) {
        throw new Error(
          `"${name}" leaves no disc beside its pixel at (${String(match.index)}, ${String(y)})`,
        );
      }
    }
  });
  return rects(art);
}

function letter(char: string): Art {
  const art = letters[char];
  if (!art) {
    throw new Error(`No art for "${char}"`);
  }
  return art;
}

/** `arts` side by side, one blank pixel between. */
function beside(...arts: Art[]): Art {
  const height = Math.max(...arts.map((art) => art.length));
  return Array.from({ length: height }, (_, y) =>
    arts.map((art) => art[y] ?? ".".repeat(art[0]?.length ?? 0)).join("."),
  );
}

/**
 * `art` centered on the face at the largest size, in steps of a hundredth,
 * that keeps every pixel inside the disc: as tall as the 13 pixels inside it
 * at most, and less when its corners would reach the rim.
 */
function filling(art: Art): Rect[] {
  const height = art.length;
  const width = art[0]?.length ?? 0;
  const center = FACE / 2;
  const fits = (size: number) =>
    art.every((line, row) =>
      Array.from(line).every((pixel, column) => {
        if (pixel !== "#") {
          return true;
        }
        const x0 = center - (width * size) / 2 + column * size;
        const y0 = center - (height * size) / 2 + row * size;
        // Every face pixel this one covers, by more than a hair.
        for (let y = Math.floor(y0 + 0.01); y < y0 + size - 0.01; y++) {
          for (let x = Math.floor(x0 + 0.01); x < x0 + size - 0.01; x++) {
            if (!insideDisc(x, y)) {
              return false;
            }
          }
        }
        return true;
      }),
    );
  for (
    let hundredths = Math.floor((1300 / height) | 0);
    hundredths > 0;
    hundredths--
  ) {
    const size = hundredths / 100;
    if (fits(size)) {
      return rects(art, {
        size,
        left: center - (width * size) / 2,
        top: center - (height * size) / 2,
      });
    }
  }
  throw new Error("Art too big for the face");
}

/** A number's icon: RRDome's digits side by side, filling the disc. */
function numberIcon(value: number): Rect[] {
  return filling(beside(...String(value).split("").map(letter)));
}

/** Every glyph: the character it is typed as, and its outlines. */
const glyphs: [string, Rect[]][] = [
  ["o", rects(disc)],
  ["s", rects(edge)],
  ...Object.entries(icons).map(([name, art]): [string, Rect[]] => [
    name,
    icon(name, art),
  ]),
  ...Array.from({ length: 10 }, (_, n): [string, Rect[]] => [
    String(n),
    numberIcon(n),
  ]),
  // 10 to 20 as single letters, as Manadings has them: A is 10, K is 20.
  ...Array.from({ length: 11 }, (_, n): [string, Rect[]] => [
    String.fromCharCode(0x41 + n),
    numberIcon(10 + n),
  ]),
  ["x", filling(letter("X"))],
  ["y", filling(letter("Y"))],
  ["z", filling(letter("Z"))],
];

/* ------------------------------------------------------------------------ */
/* The font file: a TrueType font of rectangles.                             */
/* ------------------------------------------------------------------------ */

/** Big-endian byte writer. */
class Bytes {
  private readonly parts: number[] = [];
  u8(value: number): this {
    this.parts.push(value & 0xff);
    return this;
  }
  u16(value: number): this {
    return this.u8(value >> 8).u8(value);
  }
  i16(value: number): this {
    return this.u16(value < 0 ? value + 0x10000 : value);
  }
  u32(value: number): this {
    return this.u16(Math.floor(value / 0x10000) & 0xffff).u16(value & 0xffff);
  }
  tag(text: string): this {
    for (const char of text) {
      this.u8(char.charCodeAt(0));
    }
    return this;
  }
  bytes(values: Iterable<number>): this {
    for (const value of values) {
      this.u8(value);
    }
    return this;
  }
  get length(): number {
    return this.parts.length;
  }
  done(): Uint8Array {
    return Uint8Array.from(this.parts);
  }
}

interface Glyph {
  char: string | undefined;
  rects: Rect[];
}

function glyfEntry(glyph: Glyph): Uint8Array {
  if (glyph.rects.length === 0) {
    return new Uint8Array();
  }
  const out = new Bytes();
  const xs = glyph.rects.flatMap((r) => [r.x0, r.x1]);
  const ys = glyph.rects.flatMap((r) => [r.y0, r.y1]);
  out.i16(glyph.rects.length);
  out
    .i16(Math.min(...xs))
    .i16(Math.min(...ys))
    .i16(Math.max(...xs))
    .i16(Math.max(...ys));
  glyph.rects.forEach((_, i) => out.u16(i * 4 + 3));
  out.u16(0); // no instructions
  // Clockwise, as TrueType wants an outer contour: up the left, across the top.
  const points = glyph.rects.flatMap((r) => [
    [r.x0, r.y0],
    [r.x0, r.y1],
    [r.x1, r.y1],
    [r.x1, r.y0],
  ]);
  points.forEach(() => out.u8(0x01)); // on the curve, coordinates as int16 deltas
  let last = 0;
  for (const [x] of points) {
    out.i16((x ?? 0) - last);
    last = x ?? 0;
  }
  last = 0;
  for (const [, y] of points) {
    out.i16((y ?? 0) - last);
    last = y ?? 0;
  }
  while (out.length % 4) {
    out.u8(0);
  }
  return out.done();
}

function nameTable(names: Record<number, string>): Uint8Array {
  const entries = Object.entries(names).map(([id, text]) => ({
    id: Number(id),
    data: Uint8Array.from(
      Array.from(text).flatMap((c) => [
        c.charCodeAt(0) >> 8,
        c.charCodeAt(0) & 0xff,
      ]),
    ),
  }));
  const out = new Bytes()
    .u16(0)
    .u16(entries.length)
    .u16(6 + entries.length * 12);
  let offset = 0;
  for (const entry of entries) {
    out
      .u16(3)
      .u16(1)
      .u16(0x409)
      .u16(entry.id)
      .u16(entry.data.length)
      .u16(offset);
    offset += entry.data.length;
  }
  for (const entry of entries) {
    out.bytes(entry.data);
  }
  return out.done();
}

function cmapTable(glyphList: readonly Glyph[]): Uint8Array {
  const mapped = glyphList
    .map((glyph, id) => ({ code: glyph.char?.charCodeAt(0), id }))
    .filter(
      (entry): entry is { code: number; id: number } =>
        entry.code !== undefined,
    )
    .sort((a, b) => a.code - b.code);
  const segments = [
    ...mapped.map(({ code, id }) => ({
      code,
      delta: (id - code + 0x10000) % 0x10000,
    })),
    { code: 0xffff, delta: 1 },
  ];
  const segCount = segments.length;
  const searchRange = 2 ** (Math.floor(Math.log2(segCount)) + 1);
  const sub = new Bytes()
    .u16(4)
    .u16(16 + segCount * 8)
    .u16(0)
    .u16(segCount * 2)
    .u16(searchRange)
    .u16(Math.floor(Math.log2(segCount)))
    .u16(segCount * 2 - searchRange);
  segments.forEach((s) => sub.u16(s.code));
  sub.u16(0);
  segments.forEach((s) => sub.u16(s.code));
  segments.forEach((s) => sub.u16(s.delta));
  segments.forEach(() => sub.u16(0));
  const subtable = sub.done();
  return new Bytes()
    .u16(0)
    .u16(2)
    .u16(0)
    .u16(3)
    .u32(20)
    .u16(3)
    .u16(1)
    .u32(20)
    .bytes(subtable)
    .done();
}

function checksum(data: Uint8Array): number {
  let sum = 0;
  for (let i = 0; i < data.length; i += 4) {
    sum =
      (sum +
        (((data[i] ?? 0) << 24) |
          ((data[i + 1] ?? 0) << 16) |
          ((data[i + 2] ?? 0) << 8) |
          (data[i + 3] ?? 0))) >>>
      0;
  }
  return sum;
}

function buildFont(): Uint8Array {
  const glyphList: Glyph[] = [
    { char: undefined, rects: [] }, // .notdef
    { char: " ", rects: [] },
    ...glyphs.map(([char, outlines]) => ({ char, rects: outlines })),
  ];
  const all = glyphList.flatMap((g) => g.rects);
  const xMin = Math.min(...all.map((r) => r.x0));
  const xMax = Math.max(...all.map((r) => r.x1));
  const yMin = Math.min(...all.map((r) => r.y0));
  const yMax = Math.max(...all.map((r) => r.y1));

  const glyfData = glyphList.map(glyfEntry);
  const glyf = new Bytes();
  const loca = new Bytes();
  for (const data of glyfData) {
    loca.u32(glyf.length);
    glyf.bytes(data);
  }
  loca.u32(glyf.length);

  const hmtx = new Bytes();
  for (const glyph of glyphList) {
    hmtx
      .u16(ADVANCE)
      .i16(glyph.rects.length ? Math.min(...glyph.rects.map((r) => r.x0)) : 0);
  }

  const head = new Bytes()
    .u32(0x00010000)
    .u32(0x00010000)
    .u32(0) // checkSumAdjustment, set below
    .u32(0x5f0f3cf5)
    .u16(0b1011)
    .u16(UNITS_PER_EM)
    .u32(0)
    .u32(0) // created
    .u32(0)
    .u32(0) // modified
    .i16(xMin)
    .i16(yMin)
    .i16(xMax)
    .i16(yMax)
    .u16(0)
    .u16(8)
    .i16(2)
    .i16(1) // long loca
    .i16(0);

  const hhea = new Bytes()
    .u32(0x00010000)
    .i16(ASCENT)
    .i16(-DESCENT)
    .i16(0)
    .u16(ADVANCE)
    .i16(xMin)
    .i16(ADVANCE - xMax)
    .i16(xMax)
    .i16(1)
    .i16(0)
    .i16(0)
    .i16(0)
    .i16(0)
    .i16(0)
    .i16(0)
    .i16(0)
    .u16(glyphList.length);

  const maxPoints = Math.max(...glyphList.map((g) => g.rects.length * 4));
  const maxContours = Math.max(...glyphList.map((g) => g.rects.length));
  const maxp = new Bytes()
    .u32(0x00010000)
    .u16(glyphList.length)
    .u16(maxPoints)
    .u16(maxContours);
  for (let i = 0; i < 4; i++) {
    maxp.u16(0); // composites
  }
  maxp.u16(2); // maxZones
  for (let i = 0; i < 8; i++) {
    maxp.u16(0);
  }

  const os2 = new Bytes().u16(4).i16(ADVANCE).u16(400).u16(5).u16(0); // installable
  for (const value of [550, 550, 0, 75, 550, 550, 0, 375, 50, 300]) {
    os2.i16(value); // sub/superscript, strikeout
  }
  os2.i16(0).bytes(new Uint8Array(10)); // family class, panose
  os2.u32(1).u32(0).u32(0).u32(0); // Basic Latin
  os2.tag("CAnv");
  os2.u16(0x40 | 0x80); // regular, use typo metrics
  const codes = glyphList.flatMap((g) =>
    g.char ? [g.char.charCodeAt(0)] : [],
  );
  os2.u16(Math.min(...codes)).u16(Math.max(...codes));
  os2.i16(ASCENT).i16(-DESCENT).i16(0).u16(ASCENT).u16(DESCENT);
  os2.u32(1).u32(0); // Latin 1
  os2.i16(FACE_TOP).i16(FACE_TOP).u16(0).u16(0x20).u16(1);

  const post = new Bytes()
    .u32(0x00030000)
    .u32(0)
    .i16(-100)
    .i16(50)
    .u32(0)
    .u32(0)
    .u32(0)
    .u32(0)
    .u32(0);

  const name = nameTable({
    0: 'Mana symbols for the Stardew Valley Card Anvil frame. Digits and letters from "Stardew Valley" by RRDome.',
    1: "Stardew Valley Mana",
    2: "Regular",
    3: "StardewValleyMana-1.000",
    4: "Stardew Valley Mana",
    5: "Version 1.000",
    6: "StardewValleyMana",
  });

  const tables: Record<string, Uint8Array> = {
    "OS/2": os2.done(),
    cmap: cmapTable(glyphList),
    glyf: glyf.done(),
    head: head.done(),
    hhea: hhea.done(),
    hmtx: hmtx.done(),
    loca: loca.done(),
    maxp: maxp.done(),
    name,
    post: post.done(),
  };
  const tags = Object.keys(tables).sort();
  const pad = (n: number) => (n + 3) & ~3;
  const entrySelector = Math.floor(Math.log2(tags.length));
  const out = new Bytes()
    .u32(0x00010000)
    .u16(tags.length)
    .u16(16 * 2 ** entrySelector)
    .u16(entrySelector)
    .u16(tags.length * 16 - 16 * 2 ** entrySelector);
  let offset = 12 + tags.length * 16;
  let headOffset = 0;
  for (const tag of tags) {
    const data = tables[tag] ?? new Uint8Array();
    if (tag === "head") {
      headOffset = offset;
    }
    out.tag(tag).u32(checksum(data)).u32(offset).u32(data.length);
    offset += pad(data.length);
  }
  for (const tag of tags) {
    const data = tables[tag] ?? new Uint8Array();
    out.bytes(data).bytes(new Uint8Array(pad(data.length) - data.length));
  }
  const font = out.done();
  const adjustment = (0xb1b0afba - checksum(font) + 0x100000000) % 0x100000000;
  new DataView(font.buffer).setUint32(headOffset + 8, adjustment);
  return font;
}

const target = new URL("./stardew-valley-mana.ttf", import.meta.url);
writeFileSync(target, buildFont());
console.log(`Wrote ${fileURLToPath(target)}`);
