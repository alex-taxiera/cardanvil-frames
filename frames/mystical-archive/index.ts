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
 * Every colour is one flat layer, so a one-colour card is its colour's sheet
 * whole and uses no mask. The masks are for two-colour cards, which the printed
 * ones (STA 60, 61) don't draw as two halves: only the bracket round the title,
 * the crossing lines, and the type line's and text box's edge take the colours.
 * `pinlines` is those, as rectangles in the recipe that stay clear of the parts
 * that turn gold, and `titleAndType` is everything else, drawn from the gold
 * sheet. The PSD's own two-colour layers halve the whole frame instead, so they
 * are not a guide here.
 *
 * `rightHalf` is the frame's own, unlike the other frames here. The printed line
 * under the type line changes colour sharply at its notch, right of center,
 * where Card Anvil's shared mask would fade it in the middle. The frame has no
 * crown, which Card Anvil always splits with the shared one, to disagree with.
 *
 * The `border` mask is a stack of rectangles in the recipe, solved from
 * where every sheet is black in from the card's edge.
 * The art runs to the card's edge above the text box. There is one P/T plate for
 * every colour, and no legendary crown: Proxyshop draws legendary cards as any
 * other, and so does this frame.
 */

/** A dual land's bars are Land-coloured by default; here they go gold, as on any pair. */
const sectionColors: LayoutConfig["sectionColors"] = [
  {
    sections: ["titleAndType"],
    color: "m",
    when: { pinlines: { 1: ["w", "u", "b", "r", "g"] } },
  },
];

const regular: LayoutConfig = {
  boxes: { ...boxes, ptImage: { x: 2190, y: 3860 } },
  frameAssets: { base, land, pt },
  masks,
  sectionColors,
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
