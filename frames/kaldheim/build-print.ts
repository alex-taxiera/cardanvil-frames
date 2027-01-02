/*
 * Brings the blue and green sheets closer to the printed cards. Run it once, after
 * `pnpm psd assets` and `build-pt-corners.ts` have written them:
 *
 *     node frames/kaldheim/build-print.ts
 *
 * The PSD's blue is cyan where print has a royal blue (KHM 302-305), and its green
 * emerald where print has a forest green (KHM 314, 316).
 */
import {
  at,
  HEIGHT,
  readSheet,
  WIDTH,
  writeSheet,
} from "../../scripts/sheet-png.ts";

const share = (value: number) => Math.min(1, Math.max(0, value));

interface Turn {
  /** The least and most vivid: the dark wood and the carvings are right as they are. */
  vivid: readonly [number, number];
  /** What the outline's red, green and blue are multiplied by, and then gain. */
  outline: readonly [number, number, number];
  gain: readonly [number, number, number];
  /** What the pale text box gains. */
  box: readonly [number, number, number];
}
const TURNS: Record<string, Turn> = {
  u: {
    vivid: [0.58, 0.9],
    outline: [1, 0.66, 1],
    gain: [20, 0, 8],
    box: [9, 1, 11],
  },
  g: {
    vivid: [0.3, 0.62],
    outline: [1, 0.77, 0.66],
    gain: [12, 0, 0],
    box: [8, 0, 7],
  },
};

const SETS = [
  { folder: "base", width: WIDTH, height: HEIGHT },
  { folder: "land", width: WIDTH, height: HEIGHT },
  { folder: "pt", width: 611, height: 324 },
] as const;

for (const { folder, ...size } of SETS) {
  for (const [color, turn] of Object.entries(TURNS)) {
    const path = new URL(`./regular/${folder}/${color}.png`, import.meta.url);
    const pixels = readSheet(path, size);
    for (let i = 0; i < pixels.length; i += 4) {
      const rgb = [at(pixels, i), at(pixels, i + 1), at(pixels, i + 2)];
      const most = Math.max(...rgb);
      const spread = (most - Math.min(...rgb)) / Math.max(1, most);
      const [dull, bright] = turn.vivid;
      const vivid = share((spread - dull) / (bright - dull));
      const pale = share((most - 190) / 25) * share((0.14 - spread) / 0.06);
      for (const [channel, was] of rgb.entries()) {
        const room = 1 - was / 255;
        pixels[i + channel] =
          was * (1 - vivid * (1 - at(turn.outline, channel))) +
          at(turn.gain, channel) * vivid * room * share(most / 60) +
          at(turn.box, channel) * pale * Math.min(1, room * 6);
      }
    }
    writeSheet(path, pixels, { ...size, level: 9 });
  }
}
