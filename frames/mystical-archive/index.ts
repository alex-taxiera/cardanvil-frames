import { type Frame, type LayoutConfig } from "@cardanvil/frame-kit";

import { boxes } from "./boxes";
import preview from "./preview.jpeg";
import * as base from "./regular/base";
import * as land from "./regular/land";
import * as masks from "./regular/masks";
import * as pt from "./regular/pt";

/**
 * Strixhaven's Mystical Archive showcase frame, converted from WarpDandy's
 * Proxyshop template (`MysticalArchive.psd`) with `frame-kit psd`, from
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
 * The art runs to the card's edge above the text box. There is one P/T plate for
 * every colour, and no legendary crown: Proxyshop draws legendary cards as any
 * other, and so does this frame.
 */

const regular: LayoutConfig = {
  boxes: { ...boxes, ptImage: { x: 2190, y: 3860 } },
  frameAssets: { base, land, pt },
  masks,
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

export const mysticalArchiveFrame = {
  name: "Mystical Archive",
  description:
    "Strixhaven's Mystical Archive showcase frame, converted from WarpDandy's Proxyshop template.",
  previewImage: preview,
  tags: ["Showcase", "Strixhaven", "Mystical Archive"],
  config: {
    layouts: withToken(regular),
  },
} as const satisfies Frame;
