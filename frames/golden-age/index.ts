import { type Frame, type LayoutConfig } from "@cardanvil/frame-kit";

import { boxes, fullArtBoxes, translucentBoxes } from "./boxes";
import * as fullArtBase from "./full-art/base";
import * as fullArtCrowns from "./full-art/crowns";
import * as fullArtLand from "./full-art/land";
import * as fullArtMasks from "./full-art/masks";
import * as fullArtPt from "./full-art/pt";
import fullArtPreview from "./preview.full-art.jpeg";
import preview from "./preview.jpeg";
import translucentPreview from "./preview.translucent.jpeg";
import * as base from "./regular/base";
import * as crowns from "./regular/crowns";
import * as land from "./regular/land";
import * as masks from "./regular/masks";
import * as pt from "./regular/pt";
import * as translucentBase from "./translucent/base";
import * as translucentCrowns from "./translucent/crowns";
import * as translucentLand from "./translucent/land";

/**
 * WarpDandy's Golden Age showcase frame, converted from the Proxyshop templates
 * `GoldenAge.psd` and `GoldenAgeFullArt.psd` with `frame-kit psd`, from
 * `psd-recipe.json` and `psd-recipe.full-art.json`.
 *
 * The `frameVariant` setting picks the style: the regular frame; the translucent one,
 * as the cards of Streets of New Capenna are printed (SNC 296-340), with the art
 * showing behind its bars and text box; or the full-art one, with the type bar at the
 * bottom too. Each has its own art and boxes.
 *
 * The translucent sheets are the regular ones with the bars and the text box opened
 * up, the thin lines inside the bars lit, and the gold sheet's metal turned to print's.
 * They share the regular masks and P/T plates.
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
 * Vehicles use the Artifact sheet, with a P/T plate of their own on the regular
 * frame. The full-art style has one plate for every colour.
 */

const regular: LayoutConfig = {
  boxes: { ...boxes, ptImage: { x: 2454, y: 3838 } },
  frameAssets: { base, land, pt, crown: { base: crowns } },
  masks,
  /** Where the crowns were cut from the sheet (see the recipe). */
  crownConfig: { x: 282, y: 194 },
};

/** The translucent style: the regular frame, over art that runs behind it all. */
const translucent: LayoutConfig = {
  ...regular,
  boxes: { ...translucentBoxes, ptImage: { x: 2454, y: 3838 } },
  frameAssets: {
    base: translucentBase,
    land: translucentLand,
    pt,
    crown: { base: translucentCrowns },
  },
};

/** The full-art style: see-through bars and text box over the art. */
const fullArt: LayoutConfig = {
  boxes: { ...fullArtBoxes, ptImage: { x: 2437, y: 3988 } },
  frameAssets: {
    base: fullArtBase,
    land: fullArtLand,
    pt: fullArtPt,
    crown: { base: fullArtCrowns },
  },
  masks: fullArtMasks,
  /** Where the crowns were cut from the sheet (see the recipe). */
  crownConfig: { x: 282, y: 188 },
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

export const goldenAgeFrame = {
  name: "Golden Age",
  description:
    "A gilded Art Deco showcase frame with optional translucent and full-art styles, converted from WarpDandy's Proxyshop templates.",
  previewImage: preview,
  tags: ["Showcase", "Art Deco", "Full Art"],
  config: {
    layouts: withToken(regular),
    alternateLayouts: {
      translucent: withToken(translucent),
      "full-art": withToken(fullArt),
    },
  },
  variants: {
    translucent: {
      name: "Golden Age Translucent",
      description:
        "The Golden Age showcase frame of Streets of New Capenna as it was printed, with the art showing behind its bars and text box.",
      previewImage: translucentPreview,
    },
    "full-art": {
      name: "Golden Age Full Art",
      description:
        "A gilded Art Deco showcase frame with see-through bars and text box over full art, converted from WarpDandy's Proxyshop template.",
      previewImage: fullArtPreview,
    },
  },
  templateSettings: {
    frameVariant: {
      type: "select",
      label: "Style",
      defaultValue: "normal",
      options: ["normal", "translucent", "full-art"],
    },
  },
} as const satisfies Frame;
