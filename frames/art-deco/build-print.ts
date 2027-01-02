/*
 * Brings the sheets closer to the printed cards. Run it once, after
 * `pnpm psd assets` writes them and the crowns are cut:
 *
 *     node frames/art-deco/build-print.ts
 *
 * - The PSD's blue is teal; print's is a deep sky blue (SNC 344).
 * - Its cream, in the text box and the white sheet's trim, is yellower than print's
 *   (SNC 341-349).
 */
import {
  at,
  HEIGHT,
  readSheet,
  WIDTH,
  writeSheet,
} from "../../scripts/sheet-png.ts";

const share = (value: number) => Math.min(1, Math.max(0, value));

/** Turns teal to blue, by how vivid and how bright the pixel is; `dim` darkens it. */
function toBlue(pixels: Uint8Array, dim = 1) {
  for (let i = 0; i < pixels.length; i += 4) {
    const [r, g, b] = [at(pixels, i), at(pixels, i + 1), at(pixels, i + 2)];
    const most = Math.max(r, g, b);
    if (most > 0) {
      const vivid = share((2 * (most - Math.min(r, g, b))) / most);
      pixels[i] = r + 30 * share(most / 60) * vivid * (1 - r / 255);
      pixels[i + 1] = g * (1 - 0.03 * vivid) * dim;
      pixels[i + 2] = 255 * (b / 255) ** (1 - 0.2 * vivid) * dim;
    }
  }
}

/** Takes some of the yellow out of pale, nearly gray pixels. */
function toCream(pixels: Uint8Array) {
  for (let i = 0; i < pixels.length; i += 4) {
    const [r, g, b] = [at(pixels, i), at(pixels, i + 1), at(pixels, i + 2)];
    const least = Math.min(r, g, b);
    const spread = Math.max(r, g, b) - least;
    const pale = share((least - 110) / 60) * (1 - share((spread - 45) / 20));
    pixels[i + 2] = b + 52 * pale * (1 - b / 255);
  }
}

const SETS = [
  { folder: "base", width: WIDTH, height: HEIGHT },
  { folder: "crowns", width: 2834, height: 108 },
  { folder: "pt", width: 551, height: 235 },
] as const;

for (const { folder, ...size } of SETS) {
  for (const color of ["w", "u", "b", "r", "g", "m", "a", "c", "l"]) {
    if (folder !== "base" && color !== "u" && color !== "w") {
      continue;
    }
    const path = new URL(`./regular/${folder}/${color}.png`, import.meta.url);
    const pixels = readSheet(path, size);
    if (color === "u") {
      // Print's crown is as deep a blue as its bars, where the PSD's is bright.
      toBlue(pixels, folder === "crowns" ? 0.76 : 1);
    }
    toCream(pixels);
    writeSheet(path, pixels, { ...size, level: 9 });
  }
}
