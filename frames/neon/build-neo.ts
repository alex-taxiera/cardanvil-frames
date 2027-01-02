/*
 * Brings the sheets closer to the cards printed in this frame in Kamigawa: Neon
 * Dynasty (NEO 363-405). Run it once, after `pnpm psd assets` has written them:
 *
 *     node frames/neon/build-neo.ts
 *
 * - The PSD's colors are purer than print's: its blue is cyan, its red magenta, and
 *   its green and purple have no white in them. Each is turned to print's, wherever it
 *   is vivid, so the lit edges stay white.
 * - The hole for the holofoil stamp, in the line under the text box, is filled: the
 *   line runs straight through, and the two legs of the crest that end at the hole go
 *   on down to it, like the crest's other lines.
 * - A card of two colors has gold bars and rails round a text box in both colors
 *   (NEO 361, 396). The mask of the whole frame is split into those two: the box stays
 *   in `pinlines`, and the rest goes to `titleAndType`.
 */
import { at, readSheet, WIDTH, writeSheet } from "../../scripts/sheet-png.ts";

/** The hole, and the lines round it. */
const HOLE = { left: 1384, right: 1882, top: 3940, bottom: 4060 };
/** How many columns beside it are averaged. */
const BESIDE = 12;
/** The crest's legs at the hole's top row: each goes down and out at 45 degrees. */
const LEGS = [
  { x: 1516, step: -1 },
  { x: 1740, step: 1 },
] as const;
/** Where one of its other lines crosses that row, going right, and how far to
 * either side it shows. */
const LINE = { x: 2008, reach: 28, plain: 2300 };

/** The rows, down from the hole's top, over which the legs fade into the line. */
const FADE = [18, 42] as const;

/** The pieces that aren't a full sheet, and their sizes. */
const SMALLER = [
  ["crowns", 2064, 211],
  ["pt", 598, 262],
] as const;

type Row = readonly [number, number, number];
interface Turn {
  /** How much of the three channels makes the new red, green and blue. */
  red: Row;
  green: Row;
  blue: Row;
  /** From how vivid, and up to where it is fully turned. */
  vivid: readonly [number, number];
}
const TURNS: Record<string, Turn> = {
  u: {
    red: [1, 0, 0.18],
    green: [0, 0.84, 0],
    blue: [0, 0, 1],
    vivid: [0.25, 0.6],
  },
  b: {
    red: [0.86, 0, 0],
    green: [0, 1, 0.23],
    blue: [0, 0, 0.97],
    vivid: [0.25, 0.6],
  },
  r: {
    red: [0.82, 0, 0],
    green: [0.13, 1, 0],
    blue: [0.05, 0, 0.45],
    vivid: [0.6, 1],
  },
  g: {
    red: [1, 0.36, 0],
    green: [0, 0.97, 0],
    blue: [0, 0.36, 1],
    vivid: [0.5, 1],
  },
  m: {
    red: [0.97, 0, 0],
    green: [0, 0.94, 0],
    blue: [0.23, 0, 1],
    vivid: [0.25, 0.6],
  },
  a: {
    red: [1, 0, 0.06],
    green: [0, 0.94, 0],
    blue: [0, 0, 0.98],
    vivid: [0, 0.2],
  },
};

function turnColor(pixels: Uint8Array, { red, green, blue, vivid }: Turn) {
  for (let i = 0; i < pixels.length; i += 4) {
    const rgb = [at(pixels, i), at(pixels, i + 1), at(pixels, i + 2)] as const;
    const most = Math.max(...rgb);
    const spread = (most - Math.min(...rgb)) / Math.max(1, most);
    const turned = Math.min(
      1,
      Math.max(0, (spread - vivid[0]) / (vivid[1] - vivid[0])),
    );
    for (const [c, row] of [red, green, blue].entries()) {
      const to = row[0] * rgb[0] + row[1] * rgb[1] + row[2] * rgb[2];
      pixels[i + c] = Math.round(
        Math.min(255, at(rgb, c) * (1 - turned) + to * turned),
      );
    }
  }
}

for (const [folder, width, height] of SMALLER) {
  for (const [color, turn] of Object.entries(TURNS)) {
    const path = new URL(`./regular/${folder}/${color}.png`, import.meta.url);
    const pixels = readSheet(path, { width, height });
    turnColor(pixels, turn);
    writeSheet(path, pixels, { width, height, level: 9 });
  }
}

for (const color of ["w", "u", "b", "r", "g", "m", "a", "c", "l"]) {
  const path = new URL(`./regular/base/${color}.png`, import.meta.url);
  const sheet = readSheet(path);
  const was = sheet.slice();
  const mean = (x: number, y: number, c: number) => {
    let sum = 0;
    for (let i = 0; i < BESIDE; i++) {
      sum += at(was, (y * WIDTH + x + i) * 4 + c);
    }
    return sum / BESIDE;
  };
  for (let y = HOLE.top; y < HOLE.bottom; y++) {
    const down = y - HOLE.top;
    const shows = Math.min(
      1,
      Math.max(0, (FADE[1] - down) / (FADE[1] - FADE[0])),
    );
    for (let c = 0; c < 4; c++) {
      const left = mean(HOLE.left - BESIDE, y, c);
      const right = mean(HOLE.right, y, c);
      const plain = mean(LINE.plain, y, c);
      for (let x = HOLE.left; x < HOLE.right; x++) {
        const across = (x - HOLE.left) / (HOLE.right - HOLE.left);
        let value = left * (1 - across) + right * across;
        for (const leg of LEGS) {
          const beside = (x - leg.x) * leg.step - down;
          if (Math.abs(beside) < LINE.reach) {
            const other = LINE.x + down + beside;
            value += shows * (at(was, (y * WIDTH + other) * 4 + c) - plain);
          }
        }
        const i = (y * WIDTH + x) * 4 + c;
        sheet[i] = Math.round(Math.min(255, Math.max(0, value)));
      }
    }
  }
  const turn = TURNS[color];
  if (turn) {
    turnColor(sheet, turn);
  }
  writeSheet(path, sheet, { level: 9 });
}

/** The text box, clear of the rails, and the rows of the lit rule that crosses it. */
const BOX = { left: 340, right: 2925, top: 2484, bottom: 3984 };
const RULE = { left: 372, right: 2893, top: 2696, bottom: 2764 };
const white = readSheet(new URL("./regular/base/w.png", import.meta.url));
/** How solid the box is where nothing is drawn on it. */
const CLEAR = at(white, (3000 * WIDTH + 2400) * 4 + 3);

/** A mask with the stamp's hole filled: each row goes on as it is beside the hole. */
function filledMask(path: URL) {
  const mask = readSheet(path);
  for (let y = HOLE.top - 60; y < HOLE.bottom + 60; y++) {
    const beside = at(mask, (y * WIDTH + HOLE.left - 24) * 4 + 3);
    for (let x = HOLE.left - 24; x < HOLE.right + 24; x++) {
      mask[(y * WIDTH + x) * 4 + 3] = beside;
    }
  }
  return mask;
}

const borderMask = new URL("./regular/masks/border.png", import.meta.url);
writeSheet(borderMask, filledMask(borderMask), { level: 9 });
const frameMask = new URL("./regular/masks/pinlines.png", import.meta.url);
const box = filledMask(frameMask);
const bars = box.slice();
for (let i = 3; i < box.length; i += 4) {
  const p = (i - 3) / 4;
  const x = p % WIDTH;
  const y = Math.floor(p / WIDTH);
  const within = (area: typeof BOX) =>
    x >= area.left && x < area.right && y >= area.top && y < area.bottom;
  const open = Math.min(1, (1.2 * (255 - at(white, i))) / (255 - CLEAR));
  const share = within(RULE) ? 1 : within(BOX) ? open : 0;
  const whole = at(box, i);
  box[i] = Math.round(whole * share);
  bars[i] = whole - at(box, i);
}
writeSheet(frameMask, box, { level: 9 });
const barMask = new URL("./regular/masks/titleAndType.png", import.meta.url);
writeSheet(barMask, bars, { level: 9 });
