import { type Frame, type LayoutConfig } from "@cardanvil/frame-kit";

import { boxes } from "./boxes";
import preview from "./preview.jpeg";
import silverPreview from "./preview.silver.jpeg";
import * as base from "./regular/base";
import * as crowns from "./regular/crowns";
import * as land from "./regular/land";
import * as masks from "./regular/masks";
import * as pt from "./regular/pt";
import * as silverBase from "./silver/base";
import * as silverCrowns from "./silver/crowns";
import * as silverLand from "./silver/land";
import * as silverPt from "./silver/pt";

/**
 * Kaladesh's Masterpiece Series: Inventions frame, converted from the Proxyshop
 * template (`masterpiece.psd`) with `frame-kit psd`, from `psd-recipe.json` and
 * `psd-recipe.silver.json`.
 *
 * The `frameVariant` setting picks the metal: bronze, as every Invention was
 * printed, or the PSD's silver. Every colour shares the metal's filigree, bars
 * and P/T plate, and the pinlines and the translucent text box change colour. The
 * art runs behind the whole frame and shows through both. The two metals have the
 * same shapes, so they share their masks and boxes.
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

const bronze: LayoutConfig = {
  boxes: { ...boxes, ptImage: { x: 2441, y: 3847 } },
  frameAssets: { base, land, pt, crown: { base: crowns } },
  masks,
  /** Where the crowns were cut from the sheet (see the recipe). */
  crownConfig: { x: 231, y: 222 },
};

const silver: LayoutConfig = {
  ...bronze,
  frameAssets: {
    base: silverBase,
    land: silverLand,
    pt: silverPt,
    crown: { base: silverCrowns },
  },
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
    "Kaladesh's Masterpiece Series: Inventions frame in bronze or silver, converted from the Proxyshop template.",
  previewImage: preview,
  tags: ["Showcase", "Kaladesh", "Masterpiece"],
  config: {
    layouts: withToken(bronze),
    alternateLayouts: { silver: withToken(silver) },
  },
  variants: {
    silver: {
      name: "Invention Silver",
      description:
        "Kaladesh's Masterpiece Series: Inventions frame in silver, converted from the Proxyshop template.",
      previewImage: silverPreview,
    },
  },
  templateSettings: {
    frameVariant: {
      type: "select",
      label: "Style",
      helperText: "Inventions were printed in bronze.",
      defaultValue: "normal",
      options: ["normal", "silver"],
    },
  },
} as const satisfies Frame;
