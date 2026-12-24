/*
 * Makes the extended style's mask: what to cut from the regular frame to open up
 * its sides. The extended template is the regular one, 15 px higher, without the
 * rails and the border beside the art, so the mask is how much of each of the
 * regular white sheet's pixels the extended one keeps, beside the art. Export the
 * recipe first:
 *
 *     pnpm psd export frames/crimson-fang/psd-recipe.extended.json --psd <FangExtended.psd>
 *     node frames/crimson-fang/build-extended.ts
 *
 * It reads `raw/base/w.png` and the regular style's `regular/base/w.png`, and
 * writes `extended/mask.png`.
 */
import {
  at,
  HEIGHT,
  readSheet,
  WIDTH,
  writeSheet,
} from "../../scripts/sheet-png.ts";

/** How much higher the extended template sits. */
const LIFT = 15;

/** The rows the art takes up; the two templates' bars only differ by noise. */
const ART = { from: 480, to: 2620 };

const extended = readSheet(
  new URL(
    "../../.psd-export/crimson-fang-extended/raw/base/w.png",
    import.meta.url,
  ),
);
const regular = readSheet(new URL("regular/base/w.png", import.meta.url));

const mask = new Uint8Array(WIDTH * HEIGHT * 4).fill(255);
for (let y = ART.from; y < ART.to; y++) {
  for (let x = 0; x < WIDTH; x++) {
    const i = (y * WIDTH + x) * 4 + 3;
    const now = at(regular, i);
    const kept = at(extended, i - LIFT * WIDTH * 4);
    if (now > 0 && kept < now) {
      mask[i] = Math.round((255 * kept) / now);
    }
  }
}
writeSheet(new URL("extended/mask.png", import.meta.url), mask, { level: 9 });
