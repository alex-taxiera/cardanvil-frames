/*
 * Opens up the frame's sheets the way the printed cards are (MUL 14, 15). The
 * PSD's have a blocky, faded copy of a card's art baked in behind the name, and
 * ragged black patches down the sides of the art; on the cards the art runs to
 * the border on both sides, and up behind the name, darkened. This clears the
 * patches and swaps the baked strip for see-through black. It also makes the text
 * box see-through, and lights the lower edge of the two tabs under the name, both
 * of which the PSD leaves plain. Export the recipe first, then run this before the
 * assets:
 *
 *     pnpm psd export frames/neon/psd-recipe.json --psd <TorresNeon.psd>
 *     node frames/neon/build-print.ts
 *     pnpm psd assets frames/neon/psd-recipe.json
 *
 * It reads `raw/base/` and writes `raw/print/`, plus `raw/print/frame.png`: the
 * frame's outline, filled, for the masks.
 */
import {
  at,
  HEIGHT,
  readSheet,
  WIDTH,
  writeSheet,
} from "../../scripts/sheet-png.ts";

const raw = new URL("../../.psd-export/neon/raw/", import.meta.url);

/** The art's sides on the print, and where the text box's corners start. */
const LEFT = 246;
const RIGHT = 3017;
const CORNERS = 2396;
const CORNERS_END = 2484;

/** The black behind the name: MUL 14 and 15 darken the art by about this much. */
const STRIP = 163;
/** Beside and under the lower bar, the strip fades out between these rows. */
const FADE = [560, 640] as const;

/** Rows each bar's bright part crosses in every column it reaches. */
const UPPER = { from: 180, to: 392, through: undefined };
const LOWER = { from: 540, to: 690, through: 568 };
/** A pixel this bright on the white sheet belongs to a bar... */
const BRIGHT = 90;
/** ...and so does this much of the dark line round it. */
const EDGE = 4;
/** How far the frame's soft outer edge can reach into the border. */
const SOFT = 8;

/** How solid the text box is: on MUL 14 and 15 the art behind it shows faintly. */
const BOX_OPACITY = 0.72;
/** A point in the box above its rule, and one below. */
const BOX_SEEDS = [
  [1632, 2620],
  [1632, 3000],
] as const;
/** The white sheet's box, its pattern included, lies between these... */
const BOX_BRIGHTNESS = [104, 236] as const;
/** ...and turns solid between these, towards the neon lines. */
const BOX_LINES = [140, 215] as const;
/** The box, clear of the rails beside it. */
const BOX = { left: 350, right: 2925, top: 2490, bottom: 4010 };

/** The tabs' lit lower edge: its rows, how white it gets, and how its ends fade. */
const TABS = [
  { from: 420, to: 862, fade: [16, 90] },
  { from: 2402, to: 2844, fade: [90, 16] },
] as const;
const GLOW = { from: 628, to: 660, end: 676, white: 0.95 };

const white = readSheet(new URL("base/w.png", raw));
const brightness = (x: number, y: number) => {
  const i = (y * WIDTH + x) * 4;
  return Math.max(at(white, i), at(white, i + 1), at(white, i + 2));
};

/** The rows of a bar in one column, or nothing where it doesn't reach. */
function rowsOf(bar: typeof UPPER | typeof LOWER, x: number) {
  let first = -1;
  let last = -1;
  for (let y = bar.from; y < bar.to; y++) {
    if (brightness(x, y) > BRIGHT) {
      first = first < 0 ? y : first;
      last = y;
    } else if (bar.through !== undefined && y < bar.through) {
      // Still in the strip, whose baked art is bright in places.
      first = -1;
    }
  }
  return first < 0 ? undefined : ([first, last] as const);
}

/** A bar's rows in each column, its dark outline included. */
function outline(bar: typeof UPPER | typeof LOWER) {
  const columns = Array.from({ length: WIDTH }, (_, x) => rowsOf(bar, x));
  return columns.map((_, x) => {
    const near = columns
      .slice(Math.max(0, x - EDGE), x + EDGE + 1)
      .filter((rows) => rows !== undefined);
    return near.length === 0
      ? undefined
      : ([
          Math.min(...near.map(([first]) => first)) - EDGE,
          Math.max(...near.map(([, last]) => last)) + EDGE,
        ] as const);
  });
}

const upper = outline(UPPER);
const lower = outline(LOWER);

/** Whether a pixel beside the text box's top corners is part of them. */
const isCorner = (x: number, y: number) => {
  for (let dy = -EDGE; dy <= EDGE; dy++) {
    for (let dx = -EDGE; dx <= EDGE; dx++) {
      if (y + dy >= CORNERS && brightness(x + dx, y + dy) > BRIGHT) {
        return true;
      }
    }
  }
  return false;
};

/** What replaces the sheet's pixel: an alpha for plain black, or nothing. */
function opening(x: number, y: number): number | undefined {
  const [topFirst, topLast] = upper[x] ?? [0, 0];
  if (y <= topLast) {
    // Above the bar is the border.
    return y < topFirst || upper[x] ? undefined : STRIP;
  }
  const bar = lower[x];
  if (bar && y >= bar[0] && y <= bar[1]) {
    return undefined;
  }
  if (bar && y < bar[0]) {
    return STRIP;
  }
  const [start, end] = FADE;
  const left = Math.min(1, Math.max(0, (end - y) / (end - start)));
  return Math.round(STRIP * left);
}

const alphas = new Int16Array(WIDTH * CORNERS_END).fill(-1);
for (let y = UPPER.from; y < CORNERS_END; y++) {
  for (let x = LEFT; x < RIGHT; x++) {
    const nearSide = x < LEFT + 60 || x >= RIGHT - 60;
    if (y >= CORNERS && (!nearSide || isCorner(x, y))) {
      continue;
    }
    alphas[y * WIDTH + x] = opening(x, y) ?? -1;
  }
}
// Within the corners' rows, only what lies outside them opens up.
for (let y = CORNERS; y < CORNERS_END; y++) {
  for (const [start, step] of [
    [LEFT, 1],
    [RIGHT - 1, -1],
  ] as const) {
    let x = start;
    while (at(alphas, y * WIDTH + x) >= 0) {
      x += step;
    }
    for (; x >= LEFT && x < RIGHT; x += step) {
      const inFirstHalf = step === 1 ? x < WIDTH / 2 : x >= WIDTH / 2;
      if (!inFirstHalf) {
        break;
      }
      alphas[y * WIDTH + x] = -1;
    }
  }
}

/** How far `value` is from `start` to `end`, from 0 to 1. */
const ramp = (value: number, start: number, end: number) =>
  Math.min(1, Math.max(0, (value - start) / (end - start)));

/** The box's alphas: filled out from its seeds up to the lines round it. */
const box = new Uint8Array(WIDTH * HEIGHT).fill(255);
const reached = new Uint8Array(WIDTH * HEIGHT);
const queue: (readonly [number, number])[] = [...BOX_SEEDS];
for (let next = queue.pop(); next; next = queue.pop()) {
  const [x, y] = next;
  const p = y * WIDTH + x;
  const inside =
    x >= BOX.left && x < BOX.right && y >= BOX.top && y < BOX.bottom;
  const value = brightness(x, y);
  if (
    !inside ||
    at(reached, p) ||
    value < BOX_BRIGHTNESS[0] ||
    value > BOX_BRIGHTNESS[1]
  ) {
    continue;
  }
  reached[p] = 1;
  const solid = ramp(value, ...BOX_LINES);
  box[p] = Math.round(255 * (BOX_OPACITY + (1 - BOX_OPACITY) * solid));
  queue.push([x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]);
}

/** How white the tabs' lower edge turns a pixel, from 0 to 1. */
function glow(x: number, y: number) {
  const tab = TABS.find(({ from, to }) => x >= from && x < to);
  if (!tab || brightness(x, y) <= BRIGHT) {
    return 0;
  }
  const ends =
    ramp(x, tab.from, tab.from + tab.fade[0]) *
    ramp(x, tab.to, tab.to - tab.fade[1]);
  return GLOW.white * ends * ramp(y, GLOW.from, GLOW.to) ** 2;
}

const frame = new Uint8Array(WIDTH * HEIGHT * 4);
for (const color of ["w", "u", "b", "r", "g", "m", "a", "c", "l"]) {
  const sheet = readSheet(new URL(`base/${color}.png`, raw));
  for (let p = 0; p < alphas.length; p++) {
    const alpha = at(alphas, p);
    if (alpha >= 0) {
      sheet.set([0, 0, 0, alpha], p * 4);
    }
  }
  for (let p = BOX.top * WIDTH; p < BOX.bottom * WIDTH; p++) {
    sheet[p * 4 + 3] = Math.min(at(sheet, p * 4 + 3), at(box, p));
  }
  for (let y = GLOW.from; y < GLOW.end; y++) {
    for (const { from, to } of TABS) {
      for (let x = from; x < to; x++) {
        const lit = glow(x, y);
        const i = (y * WIDTH + x) * 4;
        for (const c of [i, i + 1, i + 2]) {
          sheet[c] = Math.round(at(sheet, c) * (1 - lit) + 255 * lit);
        }
      }
    }
  }
  writeSheet(new URL(`print/${color}.png`, raw), sheet);
  if (color === "w") {
    // Each column from the first pixel that isn't border to the last, grown a
    // little so no sheet's soft edge is left outside.
    const columns = Array.from({ length: WIDTH }, (_, x) => {
      const isFrame = (y: number) => {
        const i = (y * WIDTH + x) * 4;
        return at(sheet, i + 3) < 255 || brightness(x, y) > 24;
      };
      let first = 0;
      let last = HEIGHT - 1;
      while (first < HEIGHT && !isFrame(first)) {
        first++;
      }
      while (last > first && !isFrame(last)) {
        last--;
      }
      return [first, last] as const;
    });
    columns.forEach((_, x) => {
      const near = columns
        .slice(Math.max(0, x - SOFT), x + SOFT + 1)
        .filter(([first]) => first < HEIGHT);
      if (near.length === 0) {
        return;
      }
      const start = Math.min(...near.map(([first]) => first)) - SOFT;
      const end = Math.max(...near.map(([, last]) => last)) + SOFT;
      for (let y = start; y <= end; y++) {
        frame.set([255, 255, 255, 255], (y * WIDTH + x) * 4);
      }
    });
  }
  console.log(`print/${color}.png`);
}
writeSheet(new URL("print/frame.png", raw), frame);
