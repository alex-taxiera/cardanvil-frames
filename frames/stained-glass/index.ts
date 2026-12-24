import { type Frame, type LayoutConfig } from "@cardanvil/frame-kit";

import { boxes } from "./boxes";
import preview from "./preview.jpeg";
import * as base from "./regular/base";
import * as crowns from "./regular/crowns";
import * as land from "./regular/land";
import * as masks from "./regular/masks";
import * as pt from "./regular/pt";

/**
 * Dominaria United's stained-glass showcase frame, converted from TorresVisuals'
 * Proxyshop template (`TorresStainedGlass.psd`) with `frame-kit psd`, from
 * `psd-recipe.json`. The PSD's gold sheet is its white one again, so
 * `build-gold.ts` colours it as the prints have it.
 *
 * Every colour is one flat layer: leading, bars and text box together. The PSD's
 * two-colour layers halve all of it, but the printed cards (DMU 295, 299, 311)
 * don't: only the text box and the legendary arch take the two colours, and the
 * rest is gold. So the only section mask is `rules`, the text box's glass, and
 * the rest is the `base`. On the prints the arch's rim is gold as well; here each
 * half keeps its colour's own. Card Anvil does the blending, through its shared
 * `rightHalf`.
 *
 * The PSD's Artifact and Colorless layers are the same, and it has no vehicle or
 * land layer: vehicles and lands without a colour use the Artifact one.
 */

/** The frame is silver on an artifact, and gold on any other pair; the text box follows the card's colours. */
const sectionColors: LayoutConfig["sectionColors"] = [
  { sections: ["base"], color: "a", when: { frameColor: ["a", "v"] } },
  {
    sections: ["base"],
    color: "m",
    when: { pinlines: { 1: ["w", "u", "b", "r", "g"] } },
  },
  { sections: ["base"], color: { from: "pinlines" } },
];

const regular: LayoutConfig = {
  boxes: { ...boxes, ptImage: { x: 2467, y: 3862 } },
  frameAssets: { base, land, pt, crown: { base: crowns } },
  masks,
  sectionColors,
  /** Where the crowns were cut from the sheet (see the recipe). */
  crownConfig: { x: 372, y: 176 },
};

export const stainedGlassFrame = {
  name: "Stained Glass",
  description:
    "Dominaria United's stained-glass showcase frame, converted from TorresVisuals' Proxyshop template.",
  previewImage: preview,
  tags: ["Showcase", "Dominaria United", "Stained Glass"],
  config: {
    layouts: {
      normal: regular,
      /** A token has no cost, so its title centers across the bar. */
      token: {
        ...regular,
        boxes: {
          ...regular.boxes,
          title: { ...boxes.title, width: 2484, textAlign: "center" },
        },
      },
    },
  },
} as const satisfies Frame;
