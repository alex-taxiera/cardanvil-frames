import { type Frame, type LayoutConfig } from "@cardanvil/frame-kit";

import { boxes } from "./boxes";
import preview from "./preview.jpeg";
import * as base from "./regular/base";
import * as crowns from "./regular/crowns";
import * as land from "./regular/land";
import * as masks from "./regular/masks";
import * as pt from "./regular/pt";

/**
 * Kamigawa: Neon Dynasty's Samurai showcase frame, converted from WarpDandy's
 * Proxyshop template (`Samurai.psd`) with `frame-kit psd`, from
 * `psd-recipe.json`.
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
 * Vehicles use the Artifact sheet, with a P/T plate of their own.
 */

const regular: LayoutConfig = {
  boxes: { ...boxes, ptImage: { x: 2423, y: 3850 } },
  frameAssets: { base, land, pt, crown: { base: crowns } },
  masks,
  /** Where the crowns were cut from the sheet (see the recipe). */
  crownConfig: { x: 219, y: 198 },
  /** The colorless sheet's text box is see-through, so its art runs down behind it. */
  colorArtOverrides: { c: { x: 250, y: 374, width: 2764, height: 3564 } },
};

/** The layouts a card uses. A token has no cost, so its title centers across the bar. */
function withToken(card: LayoutConfig) {
  return {
    normal: card,
    token: {
      ...card,
      boxes: {
        ...card.boxes,
        title: { ...card.boxes.title, width: 2568, textAlign: "center" },
      },
    },
  } satisfies Record<string, LayoutConfig>;
}

export const samuraiFrame = {
  name: "Samurai",
  description:
    "Kamigawa: Neon Dynasty's Samurai showcase frame, converted from WarpDandy's Proxyshop template.",
  previewImage: preview,
  tags: ["Showcase", "Kamigawa", "Neon Dynasty"],
  config: {
    layouts: withToken(regular),
  },
} as const satisfies Frame;
