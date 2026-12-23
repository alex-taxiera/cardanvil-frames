import { type Frame, type LayoutConfig } from "@cardanvil/frame-kit";

import { boxes } from "./boxes";
import preview from "./preview.jpeg";
import * as base from "./regular/base";
import * as land from "./regular/land";
import * as masks from "./regular/masks";
import * as pt from "./regular/pt";

/**
 * Streets of New Capenna's Skyscraper showcase frame, converted from WarpDandy's
 * Proxyshop template (`Skyscraper.psd`) with `frame-kit psd`, from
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
 * The PSD has a vehicle P/T plate but no vehicle sheet, so vehicles use the
 * Artifact one. It has no legendary crown: Proxyshop draws legendary cards as any
 * other, and so does this frame.
 */

const regular: LayoutConfig = {
  boxes: { ...boxes, ptImage: { x: 2441, y: 3839 } },
  frameAssets: { base, land, pt },
  masks,
  /** The colorless sheet's text box is see-through, so its art runs down behind it. */
  colorArtOverrides: { c: { x: 250, y: 248, width: 2764, height: 3760 } },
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

export const skyscraperFrame = {
  name: "Skyscraper",
  description:
    "Streets of New Capenna's Skyscraper showcase frame, converted from WarpDandy's Proxyshop template.",
  previewImage: preview,
  tags: ["Showcase", "Streets of New Capenna"],
  config: {
    layouts: withToken(regular),
  },
} as const satisfies Frame;
