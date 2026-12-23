import { type Frame, type LayoutConfig } from "@cardanvil/frame-kit";

import { boxes } from "./boxes";
import { planeswalker } from "./planeswalker";
import preview from "./preview.jpeg";
import * as base from "./regular/base";
import * as crowns from "./regular/crowns";
import * as land from "./regular/land";
import * as masks from "./regular/masks";
import * as pt from "./regular/pt";
import { sectionColors } from "./section-colors";

/**
 * WarpDandy's Art Deco showcase frame, converted from the Proxyshop templates
 * `ArtDeco.psd` and `ArtDecoPW.psd` with `frame-kit psd`, from
 * `psd-recipe.json` and `psd-recipe.planeswalker.json`.
 *
 * Every colour is one flat layer: frame, bars and text box together. The PSD's two-
 * colour layers halve all of it, but the printed cards (SNC 348, 349) don't: only the
 * thin outer lines take the two colours, and the bars and the text box are gold. So
 * `titleAndType` is everything that turns gold, solved as rectangles in the recipe,
 * and the other masks are the rest. Card Anvil does the blending, through its shared
 * `rightHalf`; the frame ships no two-colour art and no `rightHalf` of its own.
 *
 * The `border` mask is a stack of rectangles in the recipe, solved from
 * where every sheet is black in from the card's edge.
 * Vehicles use the Artifact sheet, with a P/T plate of their own.
 */

const regular: LayoutConfig = {
  boxes: { ...boxes, ptImage: { x: 2441, y: 3851 } },
  frameAssets: { base, land, pt, crown: { base: crowns } },
  masks,
  sectionColors,
  /**
   * Where the crowns were cut from the sheet (see the recipe). The PSD's crowns
   * carry the title bar too; these are cut off at its top edge (108 rows), so a
   * two-colour legend keeps the gold bar. The recipe can't do that: after
   * `psd assets`, cut them again.
   */
  crownConfig: { x: 215, y: 201 },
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

export const artDecoFrame = {
  name: "Art Deco",
  description:
    "A clean Art Deco showcase frame with planeswalkers, converted from WarpDandy's Proxyshop templates.",
  previewImage: preview,
  tags: ["Showcase", "Art Deco", "Planeswalker"],
  config: {
    layouts: { ...withToken(regular), normal_planeswalker: planeswalker },
  },
} as const satisfies Frame;
