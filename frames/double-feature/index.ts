import { type Frame, type LayoutConfig } from "@cardanvil/frame-kit";

import { boxes } from "./boxes";
import preview from "./preview.jpeg";
import * as base from "./regular/base";
import * as crowns from "./regular/crowns";
import * as land from "./regular/land";
import * as masks from "./regular/masks";
import * as pt from "./regular/pt";

/**
 * The Innistrad: Double Feature showcase frame, converted from Investigamer's
 * Proxyshop template (`double-feature.psd`, from Warpdandy's Proximity
 * assets) with `frame-kit psd`, from `psd-recipe.json`.
 *
 * Each colour is one Background layer: a hand-drawn outline in the colour
 * around black bars, with a shared black text box and border on top. Only the
 * outline changes colour, and the PSD's two-colour layers blend it across the
 * card, which is frame-kit's gold two-colour composite: `pinlines` is the
 * Background shape outside the bars and text box, `rules` the text box,
 * `titleAndType` the bars. Card Anvil blends through its shared `rightHalf`;
 * the frame ships none.
 *
 * Proxyshop picks the background by the card's pinlines, so a land wears its
 * colours' frame (`land` is the colour sheets) and only a colourless land the
 * PSD's Land frame.
 *
 * The Gold layer's art window is 17 px narrower on each side than the other
 * colours', and carries a few faint stray marks inside it; the sheet keeps
 * both, as Proxyshop prints them. Any card built on the Gold sheet shows them,
 * two-colour cards and dual lands included.
 */

/** Where the crowns and P/T plates were cut from the sheet (see report.json). */
const crownConfig = { x: 3, y: 9 };
const ptImage = { x: 2486, y: 3881 };

const regular: LayoutConfig = {
  boxes: { ...boxes, ptImage },
  frameAssets: { base, land, pt, crown: { base: crowns } },
  masks,
  crownConfig,
  hybridTitleMask: "titleAndType",
};

export const doubleFeatureFrame = {
  name: "Double Feature",
  description:
    "The Innistrad: Double Feature showcase frame, converted from Investigamer's Proxyshop template.",
  previewImage: preview,
  tags: ["Showcase", "Innistrad Double Feature"],
  config: {
    layouts: {
      normal: regular,
      /** A token has no cost, so its title centers across the whole bar. */
      token: {
        ...regular,
        boxes: {
          ...regular.boxes,
          title: {
            ...regular.boxes.title,
            width: 2492,
            textAlign: "center",
          },
        },
      },
    },
  },
} as const satisfies Frame;
