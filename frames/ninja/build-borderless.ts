/*
 * Colours the borderless style's artifact, land and colourless sheets. Its PSD
 * reuses the black sheet for artifacts and the gold one for lands, but printed
 * Ninja artifacts are silver (NEO 332, 342, 344), and the regular style has
 * sheets of its own for both. The two templates are the same picture, one pixel
 * left and eight down, so this takes the regular sheet's colours and the
 * borderless one's transparency. Export the recipe first, then run this before the
 * assets:
 *
 *     pnpm psd export frames/ninja/psd-recipe.borderless.json --psd <file>
 *     node frames/ninja/build-borderless.ts
 *     pnpm psd assets frames/ninja/psd-recipe.borderless.json
 *
 * It reads `raw/base/m.png` and the regular style's `regular/base/`, and writes
 * `raw/print/a.png` and `raw/print/l.png`.
 */
import {
  at,
  HEIGHT,
  readSheet,
  WIDTH,
  writeSheet,
} from "../../scripts/sheet-png.ts";

/** Where the borderless template sits, from the regular one. */
const SHIFT = { x: -1, y: 8 };

const raw = new URL("../../.psd-export/ninja-borderless/raw/", import.meta.url);

/** The gold sheet: like the artifact and land ones, it has no top trim. */
const gold = readSheet(new URL("base/m.png", raw));

for (const color of ["a", "l"]) {
  const regular = readSheet(
    new URL(`regular/base/${color}.png`, import.meta.url),
  );
  const out = gold.slice();
  for (let y = SHIFT.y; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH + SHIFT.x; x++) {
      const to = (y * WIDTH + x) * 4;
      const from = ((y - SHIFT.y) * WIDTH + x - SHIFT.x) * 4;
      if (at(gold, to + 3) === 0) {
        continue;
      }
      for (let c = 0; c < 3; c++) {
        out[to + c] = at(regular, from + c);
      }
    }
  }
  writeSheet(new URL(`print/${color}.png`, raw), out);
  console.log(`print/${color}.png`);
}
