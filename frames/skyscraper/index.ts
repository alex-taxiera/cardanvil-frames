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
 * Every colour is one flat layer: frame, bars and text box together. The PSD's two-
 * colour layers halve all of it, but the printed cards (SNC 350, 352) don't: only the
 * line round the art, the arch, and the type line's and text box's edge take the two
 * colours, and the title bar's trim and the outer rails are gold. So `titleAndType` is
 * everything that turns gold, solved as rectangles in the recipe, and the other masks
 * are the rest. Card Anvil does the blending, through its shared `rightHalf`; the
 * frame ships no two-colour art and no `rightHalf` of its own.
 *
 * The `border` mask is a stack of rectangles in the recipe, solved from
 * where every sheet is black in from the card's edge.
 * The PSD has a vehicle P/T plate but no vehicle sheet, so vehicles use the
 * Artifact one. It has no legendary crown: Proxyshop draws legendary cards as any
 * other, and so does this frame.
 */

/** The gold parts are gold on any pair, dual lands and artifacts too; otherwise the card is one colour throughout. */
const sectionColors: LayoutConfig["sectionColors"] = [
  {
    sections: ["titleAndType"],
    color: "m",
    when: { pinlines: { 1: ["w", "u", "b", "r", "g"] } },
  },
  { sections: ["titleAndType"], color: { from: "pinlines" } },
];

const regular: LayoutConfig = {
  boxes: { ...boxes, ptImage: { x: 2441, y: 3839 } },
  frameAssets: { base, land, pt },
  masks,
  sectionColors,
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
