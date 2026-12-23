import { type Frame, type LayoutConfig } from "@cardanvil/frame-kit";

import { boxes, glitchBoxes } from "./boxes";
import * as glitchBase from "./glitch/base";
import * as glitchCrowns from "./glitch/crowns";
import * as glitchLand from "./glitch/land";
import * as glitchMasks from "./glitch/masks";
import * as glitchPt from "./glitch/pt";
import preview from "./preview.jpeg";
import * as base from "./regular/base";
import * as crowns from "./regular/crowns";
import * as land from "./regular/land";
import * as masks from "./regular/masks";
import * as pt from "./regular/pt";

/**
 * Kamigawa: Neon Dynasty's Ninja showcase frame, converted from WarpDandy's
 * Proxyshop templates (`Ninja.psd` and `NinjaGlitch.psd`) with
 * `frame-kit psd`, from `psd-recipe.json` and `psd-recipe.glitch.json`.
 *
 * The `frameVariant` setting picks the style: the regular frame, or the glitch
 * one, whose edges break up and whose art runs to the card's sides. Each has its
 * own art, masks and boxes.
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
 * Vehicles use the Artifact sheet and P/T plate. The glitch PSD's Colorless crown
 * is empty, so colorless legends use the Artifact one there.
 */

const regular: LayoutConfig = {
  boxes: { ...boxes, ptImage: { x: 2451, y: 3813 } },
  frameAssets: { base, land, pt, crown: { base: crowns } },
  masks,
  /** Where the crowns were cut from the sheet (see the recipe). */
  crownConfig: { x: 243, y: 227 },
  /** The colorless sheet's text box is see-through, so its art runs down behind it. */
  colorArtOverrides: { c: { x: 218, y: 329, width: 2848, height: 3594 } },
};

/** The glitch style: broken-up edges, with the art running to the sides. */
const glitch: LayoutConfig = {
  boxes: { ...glitchBoxes, ptImage: { x: 2450, y: 3808 } },
  frameAssets: {
    base: glitchBase,
    land: glitchLand,
    pt: glitchPt,
    crown: { base: glitchCrowns },
  },
  masks: glitchMasks,
  /** Where the crowns were cut from the sheet (see the recipe). */
  crownConfig: { x: 242, y: 222 },
  /** The colorless sheet's text box is see-through, so its art runs down behind it. */
  colorArtOverrides: { c: { x: 0, y: 329, width: 3264, height: 3594 } },
};

/** The layouts a card uses. A token has no cost, so its title centers across the bar. */
function withToken(card: LayoutConfig) {
  return {
    normal: card,
    token: {
      ...card,
      boxes: {
        ...card.boxes,
        title: { ...card.boxes.title, width: 2532, textAlign: "center" },
      },
    },
  } satisfies Record<string, LayoutConfig>;
}

export const ninjaFrame = {
  name: "Ninja",
  description:
    "Kamigawa: Neon Dynasty's Ninja showcase frame with an optional glitch style, converted from WarpDandy's Proxyshop templates.",
  previewImage: preview,
  tags: ["Showcase", "Kamigawa", "Neon Dynasty"],
  config: {
    layouts: withToken(regular),
    alternateLayouts: { glitch: withToken(glitch) },
  },
  templateSettings: {
    frameVariant: {
      type: "select",
      label: "Style",
      defaultValue: "normal",
      options: ["normal", "glitch"],
    },
  },
} as const satisfies Frame;
