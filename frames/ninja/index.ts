import { type Frame, type LayoutConfig } from "@cardanvil/frame-kit";

import * as borderlessBase from "./borderless/base";
import * as borderlessCrowns from "./borderless/crowns";
import * as borderlessLand from "./borderless/land";
import * as borderlessMasks from "./borderless/masks";
import {
  boxes,
  borderlessBoxes,
  glitchBoxes,
  tallBoxes,
  twoAbilityBoxes,
  walkerBoxes,
} from "./boxes";
import * as glitchBase from "./glitch/base";
import * as glitchCrowns from "./glitch/crowns";
import * as glitchLand from "./glitch/land";
import * as glitchMasks from "./glitch/masks";
import * as glitchPt from "./glitch/pt";
import * as badges from "./planeswalker/badges";
import * as walkerMasks from "./planeswalker/masks";
import * as walker from "./planeswalker/regular";
import * as walkerTall from "./planeswalker/tall";
import * as walkerTallMasks from "./planeswalker/tallMasks";
import borderlessPreview from "./preview.borderless.jpeg";
import glitchPreview from "./preview.glitch.jpeg";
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
 * The `frameVariant` setting picks the style: the regular frame; the glitch one,
 * whose edges break up and whose art runs to the card's sides; or the borderless
 * one, whose bars and text box are see-through over art that fills the card. Each
 * has its own art, masks and boxes.
 *
 * The borderless style is converted from TorresVisuals' Ninja Fullart template
 * (`TorresNinjaFullart.psd`), from `psd-recipe.borderless.json`. It is the regular
 * template, one pixel left and eight down, so the P/T plates and the silver and
 * land crowns are the regular ones. `build-borderless.ts` gives its artifacts and
 * lands the regular style's colours, which the template lacks. No such card was
 * printed. Its art, in `borderless/`, is shared under CC-BY-4.0.
 *
 * Every colour is one flat layer: frame, bars and text box together. The PSD's two-
 * colour layers halve all of it, but the printed cards (NEO 352, 353) don't: the bars'
 * edges, the gems, the text box and the bracket under it take the two colours, and the
 * bars and the side rails are gold. So `titleAndType` is everything that turns gold,
 * solved as rectangles in the recipe, and the other masks are the rest. Card Anvil
 * does the blending, through its shared `rightHalf`; the frame ships no two-colour art
 * and no `rightHalf` of its own. No two-colour card was printed in the glitch style,
 * which follows the regular one.
 *
 * The `border` mask is a stack of rectangles in the recipe, solved from
 * where every sheet is black in from the card's edge.
 * Vehicles use the Artifact sheet and P/T plate. The glitch PSD's Colorless crown
 * is empty, so colorless legends use the Artifact one there.
 *
 * `build-stampless.ts` fills the hole the PSD leaves for the holofoil stamp in the
 * regular style, as print's commons have it.
 */

/**
 * The gold parts are the artifact's silver on any artifact, as printed
 * (NEO 332, 342, 344), and gold on any other pair, dual lands too; otherwise the
 * card is one colour throughout.
 */
const sectionColors: LayoutConfig["sectionColors"] = [
  { sections: ["titleAndType"], color: "a", when: { frameColor: ["a", "v"] } },
  {
    sections: ["titleAndType"],
    color: "m",
    when: { pinlines: { 1: ["w", "u", "b", "r", "g"] } },
  },
  { sections: ["titleAndType"], color: { from: "pinlines" } },
];

const regular: LayoutConfig = {
  boxes: { ...boxes, ptImage: { x: 2428, y: 3822 } },
  frameAssets: { base, land, pt, crown: { base: crowns } },
  masks,
  sectionColors,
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
  sectionColors,
  /** Where the crowns were cut from the sheet (see the recipe). */
  crownConfig: { x: 242, y: 222 },
  /** The colorless sheet's text box is see-through, so its art runs down behind it. */
  colorArtOverrides: { c: { x: 0, y: 329, width: 3264, height: 3594 } },
};

/** The borderless style: see-through bars and text box over the art. */
const borderless: LayoutConfig = {
  boxes: { ...borderlessBoxes, ptImage: { x: 2450, y: 3821 } },
  frameAssets: {
    base: borderlessBase,
    land: borderlessLand,
    pt,
    crown: { base: borderlessCrowns },
  },
  masks: borderlessMasks,
  sectionColors,
  /** Where the crowns were cut from the sheet (see the recipe). */
  crownConfig: { x: 242, y: 235 },
};

/**
 * Planeswalkers, as on Kaito Shizuki (NEO 350), in two heights: for up to three
 * abilities, and for four. Their sheets come from Magic: The Gathering Arena's art
 * for this frame, enlarged and laid over print. The crown is part of the sheet, as
 * every printed planeswalker is legendary, and the art runs down behind the abilities.
 */
const planeswalker: LayoutConfig = {
  boxes: walkerBoxes,
  twoAbilityBoxes,
  tallBoxes,
  frameAssets: { base: walker, tall: walkerTall, planeswalker: badges },
  masks: walkerMasks,
  tallMasks: walkerTallMasks,
  sectionColors,
  planeswalkerConfig: {
    abilitySpacing: 0.005,
    separatorHeight: 0,
    textPaddingX: 188,
    staticTextPaddingX: 60,
    textPaddingRight: 40,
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
        title: { ...card.boxes.title, width: 2532, textAlign: "center" },
      },
    },
  } satisfies Record<string, LayoutConfig>;
}

export const ninjaFrame = {
  name: "Ninja",
  description:
    "Kamigawa: Neon Dynasty's Ninja showcase frame with optional glitch and borderless styles, converted from WarpDandy's and TorresVisuals' Proxyshop templates.",
  previewImage: preview,
  tags: ["Showcase", "Kamigawa", "Neon Dynasty"],
  config: {
    layouts: {
      ...withToken(regular),
      normal_planeswalker: planeswalker,
    },
    alternateLayouts: {
      glitch: withToken(glitch),
      borderless: withToken(borderless),
    },
  },
  variants: {
    glitch: {
      name: "Ninja Glitch",
      description:
        "Kamigawa: Neon Dynasty's Ninja showcase frame with broken-up edges and art that runs to the card's sides, converted from WarpDandy's Proxyshop template.",
      previewImage: glitchPreview,
    },
    borderless: {
      name: "Ninja Borderless",
      description:
        "Kamigawa: Neon Dynasty's Ninja showcase frame with see-through bars and text box over art that fills the card, converted from TorresVisuals' Proxyshop template.",
      previewImage: borderlessPreview,
      tags: ["Showcase", "Kamigawa", "Neon Dynasty", "Borderless"],
    },
  },
  templateSettings: {
    frameVariant: {
      type: "select",
      label: "Style",
      defaultValue: "normal",
      options: ["normal", "glitch", "borderless"],
    },
  },
} as const satisfies Frame;
