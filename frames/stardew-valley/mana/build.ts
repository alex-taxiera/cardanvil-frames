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
 * Every glyph is drawn on one grid of 50 font units, 22 to the em. A face is
 * 18 pixels square, its edge two more below and one to the left, and each
 * glyph advances 20.
 *
 * The art is redrawn from the Stardew Valley Secret Lair cards' symbols. The
 * digits, X, Y and Z are RRDome's, copied pixel for pixel from the frame's
 * "Stardew Valley" font (see `../font/readme.txt`).
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const UNIT = 50;
const UNITS_PER_EM = 22 * UNIT;
const ADVANCE = 20 * UNIT;
const ASCENT = 880;
const DESCENT = 220;
/** The face's top, in font units: its 18 rows run down to -100. */
const FACE_TOP = 800;
const FACE = 18;

/** One pixel row per string, top first: `#` is drawn, anything else is not. */
type Art = readonly string[];

/** A disc 18 pixels across, as each row's run of pixels. */
const DISC_ROWS: readonly (readonly [number, number])[] = [
  [6, 11],
  [4, 13],
  [3, 14],
  [2, 15],
  [1, 16],
  [1, 16],
  [0, 17],
  [0, 17],
  [0, 17],
  [0, 17],
  [0, 17],
  [0, 17],
  [1, 16],
  [1, 16],
  [2, 15],
  [3, 14],
  [4, 13],
  [6, 11],
];

const disc: Art = DISC_ROWS.map(([from, to]) =>
  Array.from({ length: FACE }, (_, x) =>
    x >= from && x <= to ? "#" : ".",
  ).join(""),
);

/**
 * The coin's edge: the disc two pixels lower and one to the left, where the
 * disc does not cover it. Drawn from one column left of the face's.
 */
const EDGE_LEFT = -1;
const edge: Art = Array.from({ length: FACE + 2 }, (_, y) =>
  Array.from({ length: FACE - EDGE_LEFT }, (_, i) => {
    const x = i + EDGE_LEFT;
    const lower = DISC_ROWS[y - 2];
    const face = DISC_ROWS[y];
    const inLower =
      lower !== undefined && x >= lower[0] - 1 && x <= lower[1] - 1;
    const inFace = face !== undefined && x >= face[0] && x <= face[1];
    return inLower && !inFace ? "#" : ".";
  }).join(""),
);

/** The icons, each on the 18 x 18 face. */
const icons: Record<string, Art> = {
  w: [
    "..................",
    "........#.........",
    "........#....#....",
    ".........#..##....",
    "..##.....#.#......",
    "...#...####.......",
    "....#.######......",
    ".....########.....",
    "...##########.##..",
    ".##..##########...",
    ".....########.....",
    "......######.#....",
    ".......####...#...",
    "......#.#.....##..",
    "....##..#.........",
    "....#....#........",
    ".........#........",
    "..................",
  ],
  u: [
    "..................",
    "..................",
    ".........#........",
    "........##........",
    "........##........",
    ".......####.......",
    ".......####.......",
    "......######......",
    "......######......",
    ".....########.....",
    ".....######.#.....",
    ".....######.#.....",
    ".....########.....",
    "......######......",
    ".......####.......",
    "..................",
    "..................",
    "..................",
  ],
  b: [
    "..................",
    "..................",
    "......######......",
    "....##########....",
    "...############...",
    "...############...",
    "...############...",
    "...##...##...##...",
    "...##...##...##...",
    "....####..####....",
    ".....###..###.....",
    "......######......",
    "......#.##.#......",
    "......######......",
    ".......####.......",
    "..................",
    "..................",
    "..................",
  ],
  r: [
    "..................",
    "........###.......",
    "....##....###.....",
    "...##...##..##....",
    ".........#..##....",
    "........##..###...",
    "............####..",
    ".......#.....###..",
    ".....###...#.###..",
    "....######..####..",
    "...#######..###...",
    "...########.##....",
    "...############...",
    "...###########....",
    "....#########.....",
    "......####........",
    "..................",
    "..................",
  ],
  g: [
    "..................",
    "......######......",
    "....##########....",
    "...############...",
    "..##############..",
    "..##############..",
    ".################.",
    ".################.",
    ".#######.########.",
    ".####.###.#.#####.",
    "..####.####.####..",
    "....##..####..##..",
    ".......####.......",
    ".......####.......",
    ".......####.......",
    ".....########.....",
    "..................",
    "..................",
  ],
  c: [
    "..................",
    "..................",
    "........##........",
    ".......####.......",
    "......##..##......",
    ".....##....##.....",
    "....##......##....",
    "...##...##...##...",
    "..##...####...##..",
    "..##...####...##..",
    "...##...##...##...",
    "....##......##....",
    ".....##....##.....",
    "......##..##......",
    ".......####.......",
    "........##........",
    "..................",
    "..................",
  ],
  t: [
    "..................",
    "..................",
    "..................",
    "......###....#....",
    "....########.#....",
    "....##########....",
    "....##....####....",
    "...###....#####...",
    "....##...#####....",
    "....###...........",
    "....###...........",
    ".....###..........",
    ".....###..........",
    "......##..........",
    "..................",
    "..................",
    "..................",
    "..................",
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

/** `art` set side by side, one blank pixel between. */
function beside(...arts: Art[]): Art {
  const height = Math.max(...arts.map((art) => art.length));
  return Array.from({ length: height }, (_, y) =>
    arts.map((art) => art[y] ?? ".".repeat(art[0]?.length ?? 0)).join("."),
  );
}

/** `art` centered on the face, its top on row `top`; left of center when odd. */
function onFace(art: Art, top: number): Art {
  const width = art[0]?.length ?? 0;
  const left = Math.floor((FACE - width) / 2);
  return Array.from({ length: FACE }, (_, y) => {
    const row = art[y - top];
    return row === undefined
      ? ".".repeat(FACE)
      : ".".repeat(left) + row + ".".repeat(FACE - left - width);
  });
}

function letter(char: string): Art {
  const art = letters[char];
  if (!art) {
    throw new Error(`No art for "${char}"`);
  }
  return art;
}

/**
 * The rows of each of RRDome's letters drawn twice to stand it 14 pixels
 * tall, nearly the disc's height: its straight strokes, so its diagonals keep
 * their steps.
 */
const TALL_ROWS: Record<string, readonly number[]> = {
  "0": [1, 2, 3, 4, 5],
  "1": [2, 3, 4, 5, 6],
  "2": [1, 2, 2, 3, 7],
  "3": [1, 2, 5, 6, 7],
  "4": [1, 2, 6, 7, 8],
  "5": [1, 2, 4, 5, 6],
  "6": [1, 2, 3, 5, 6],
  "7": [1, 2, 4, 6, 7],
  "8": [1, 2, 4, 5, 6],
  "9": [1, 2, 3, 5, 6],
  X: [0, 1, 7, 8],
  Y: [0, 1, 7, 8],
  Z: [1, 1, 7, 8],
};

/** RRDome's letter, stood 14 pixels tall (see `TALL_ROWS`). */
function tall(char: string): Art {
  const repeats = TALL_ROWS[char] ?? [];
  return letter(char).flatMap((row, y) => [
    row,
    ...repeats.filter((repeat) => repeat === y).map(() => row),
  ]);
}

/** A number's icon: its tall digits side by side, from the face's third row. */
function numberIcon(value: number): Art {
  return onFace(beside(...String(value).split("").map(tall)), 2);
}

/** Every glyph: the character it is typed as, its art, and the face column
 * its art starts at when not the first. */
const glyphs: [string, Art, number?][] = [
  ["o", disc],
  ["s", edge, EDGE_LEFT],
  ...Object.entries(icons),
  ...Array.from({ length: 10 }, (_, n): [string, Art] => [
    String(n),
    numberIcon(n),
  ]),
  // 10 to 20 as single letters, as Manadings has them: A is 10, K is 20.
  ...Array.from({ length: 11 }, (_, n): [string, Art] => [
    String.fromCharCode(0x41 + n),
    numberIcon(10 + n),
  ]),
  ["x", onFace(tall("X"), 2)],
  ["y", onFace(tall("Y"), 2)],
  ["z", onFace(tall("Z"), 2)],
];

/* ------------------------------------------------------------------------ */
/* The font file: a TrueType font of rectangles.                             */
/* ------------------------------------------------------------------------ */

interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/**
 * The art's pixels as rectangles in font units: each row's runs, a run merged
 * with the same run in the rows below it. `left` is the face column the
 * art's first is.
 */
function rects(art: Art, left = 0): Rect[] {
  for (const row of art) {
    if (row.length !== FACE - left) {
      throw new Error(
        `A row is ${String(row.length)} pixels, not ${String(FACE - left)}: "${row}"`,
      );
    }
  }
  const open = new Map<string, Rect>();
  const done: Rect[] = [];
  art.forEach((row, y) => {
    const runs = new Set<string>();
    for (const match of row.matchAll(/#+/g)) {
      const from = match.index;
      const to = from + match[0].length;
      const key = `${String(from)}:${String(to)}`;
      runs.add(key);
      const top = FACE_TOP - y * UNIT;
      const below = top - UNIT;
      const rect = open.get(key);
      if (rect) {
        rect.y0 = below;
      } else {
        open.set(key, {
          x0: UNIT + (left + from) * UNIT,
          x1: UNIT + (left + to) * UNIT,
          y0: below,
          y1: top,
        });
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
    ...glyphs.map(([char, art, left]) => ({ char, rects: rects(art, left) })),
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
