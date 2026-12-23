import { type Frame, type LayoutConfig } from "@cardanvil/frame-kit";

import { boxes } from "./boxes";
import preview from "./preview.jpeg";
import * as base from "./regular/base";
import * as crowns from "./regular/crowns";
import * as land from "./regular/land";
import * as masks from "./regular/masks";
import * as pt from "./regular/pt";

/**
 * Kaladesh's Masterpiece Series: Inventions frame, converted from the Proxyshop
 * template (`masterpiece.psd`) with `frame-kit psd`, from `psd-recipe.json`.
 *
 * This is the PSD's silver version: every colour shares the silver filigree, bars
 * and P/T plate, and the pinlines and the translucent text box change colour. The
 * art runs behind the whole frame and shows through both.
 *
 * Every colour is one flat layer: frame, bars and text box together. The PSD's
 * two-colour layers are its colours' own halves, bars included, so `pinlines`
 * and `rules` between them cover the whole frame and there is no
 * `titleAndType` mask: a two-colour card is one colour's sheet faded into the
 * other's. Card Anvil does the blending, through its shared `rightHalf`; the
 * frame ships no two-colour art and no `rightHalf` of its own.
 *
 * The `border` mask is a stack of rectangles in the recipe, solved from
 * where every sheet is black in from the card's edge.
 * A legendary card's crown covers the filigree along the top edge. Vehicles use
 * the Artifact sheet.
 */

const regular: LayoutConfig = {
  boxes: { ...boxes, ptImage: { x: 2441, y: 3847 } },
  frameAssets: { base, land, pt, crown: { base: crowns } },
  masks,
  /** Where the crowns were cut from the sheet (see the recipe). */
  crownConfig: { x: 231, y: 222 },
};

/** The layouts a card uses. A token has no cost, so its title centers across the bar. */
function withToken(card: LayoutConfig) {
  return {
    normal: card,
    token: {
      ...card,
      boxes: {
        ...card.boxes,
        title: { ...card.boxes.title, width: 2492, textAlign: "center" },
      },
    },
  } satisfies Record<string, LayoutConfig>;
}

export const inventionFrame = {
  name: "Invention",
  description:
    "Kaladesh's Masterpiece Series: Inventions frame in silver, converted from the Proxyshop template.",
  previewImage: preview,
  tags: ["Showcase", "Kaladesh", "Masterpiece"],
  config: {
    layouts: withToken(regular),
  },
} as const satisfies Frame;
