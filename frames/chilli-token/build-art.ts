/*
 * Takes the frame apart, so the text box can grow with the text. The PSD has a
 * whole sheet per colour for every kind of token, and a fade for each length of
 * text; the sheets differ only in the top, on a legend, and in the P/T plate.
 * Card Anvil paints the fade over the frame, so what the fade must not darken,
 * the lines round the card's foot and the plate, is painted again over it.
 * Export the recipe first, then run this before the assets:
 *
 *     pnpm psd export frames/chilli-token/psd-recipe.json --psd <chilli-token.psd>
 *     node frames/chilli-token/build-art.ts
 *     pnpm psd assets frames/chilli-token/psd-recipe.json
 *
 * It reads `raw/base/`, `raw/legend/` and `raw/creature/w.png`, and writes, to
 * `raw/art/`:
 *
 * - `crown-{c}`: the top of a legend's sheet, which stands in for the crown;
 * - `legendary`: all but that top, to cut from the base sheet of a legend;
 * - `foot-first`, `foot-second`: the lines round the foot, for one colour and
 *   for a pair's second, which fades in as Card Anvil's own halves do;
 * - `plate-fill`, `plate-line`: the P/T plate, its black and its line.
 */
import {
  at,
  HEIGHT,
  readSheet,
  WIDTH,
  writeSheet,
} from "../../scripts/sheet-png.ts";

const raw = new URL("../../.psd-export/chilli-token/raw/", import.meta.url);
const read = (name: string) => readSheet(new URL(`${name}.png`, raw));
const write = (name: string, sheet: Uint8Array) => {
  writeSheet(new URL(`art/${name}.png`, raw), sheet);
  console.log(`art/${name}.png`);
};

type Rect = readonly [left: number, top: number, right: number, bottom: number];

/** Holds everything a legend's sheet draws differently, and no line's end. */
const TOP: Rect = [222, 208, 3042, 656];
/** Below here the lines curve in to the foot. */
const FOOT = 3680;
/** Holds the plate. */
const PLATE: Rect = [2440, 3816, 2992, 4110];

/**
 * How much of a pair's second colour Card Anvil's shared `rightHalf` lets
 * through, of 255, every 50 px from x = 1450.
 */
const SECOND = [
  0, 17, 43, 70, 101, 132, 160, 186, 208, 226, 239, 249, 254, 255,
];
const second = (x: number) => {
  const t = Math.min(SECOND.length - 1, Math.max(0, (x - 1450) / 50));
  const i = Math.floor(t);
  const low = at(SECOND, i);
  const high = at(SECOND, Math.min(SECOND.length - 1, i + 1));
  return (low + (high - low) * (t - i)) / 255;
};

/** Calls `visit` with each pixel of a rectangle and where it starts. */
function eachPixel(
  [left, top, right, bottom]: Rect,
  visit: (i: number, x: number, y: number) => void,
) {
  for (let y = top; y < bottom; y++) {
    for (let x = left; x < right; x++) {
      visit((y * WIDTH + x) * 4, x, y);
    }
  }
}

const blank = () => new Uint8Array(WIDTH * HEIGHT * 4);

for (const color of ["w", "u", "b", "r", "g", "m", "a", "c", "l"]) {
  const legend = read(`legend/${color}`);
  const crown = blank();
  eachPixel(TOP, (i) => {
    crown.set(legend.subarray(i, i + 4), i);
  });
  write(`crown-${color}`, crown);
}

const cut = new Uint8Array(WIDTH * HEIGHT * 4).fill(255);
eachPixel(TOP, (i) => cut.fill(0, i, i + 4));
write("legendary", cut);

/** How much of a pixel is line: the white sheet's lines are its only light. */
const LINE = 248;
const lineAt = (sheet: Uint8Array, i: number) =>
  at(sheet, i + 3) < 255 ? 0 : Math.min(1, at(sheet, i) / LINE);

const white = read("base/w");
const footFirst = blank();
const footSecond = blank();
eachPixel([0, FOOT, WIDTH, HEIGHT], (i, x) => {
  const line = Math.round(255 * lineAt(white, i));
  if (line > 0) {
    footFirst.set([255, 255, 255, line], i);
    footSecond.set([255, 255, 255, Math.round(line * second(x))], i);
  }
});
write("foot-first", footFirst);
write("foot-second", footSecond);

const creature = read("creature/w");
const plateFill = blank();
const plateLine = blank();
const [left, top, right, bottom] = PLATE;
for (let y = top; y < bottom; y++) {
  // The plate is what a creature's sheet has and the other lacks.
  let first = right;
  let last = left;
  for (let x = left; x < right; x++) {
    const i = (y * WIDTH + x) * 4;
    if ([0, 1, 2, 3].some((c) => at(creature, i + c) !== at(white, i + c))) {
      first = Math.min(first, x);
      last = x;
    }
  }
  for (let x = first; x <= last; x++) {
    const i = (y * WIDTH + x) * 4;
    // The plate's glass lets a quarter of the art through in the PSD, but here
    // the foot's lines would show too.
    plateFill.set([0, 0, 0, 255], i);
    const line = Math.round(255 * lineAt(creature, i));
    plateLine.set([255, 255, 255, line], i);
  }
}
write("plate-fill", plateFill);
write("plate-line", plateLine);
