import { type Frame, type LayoutConfig } from "@cardanvil/frame-kit";

import { boxes, tallBoxes, twoAbilityBoxes, walkerBoxes } from "./boxes";
import * as badges from "./planeswalker/badges";
import * as walkerMasks from "./planeswalker/masks";
import * as walker from "./planeswalker/regular";
import * as walkerTall from "./planeswalker/tall";
import * as walkerTallMasks from "./planeswalker/tallMasks";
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
 * Every colour is one flat layer: frame, bars and text box together. The PSD's two-
 * colour layers halve all of it, but the printed cards (NEO 327, 329) don't: the trim
 * round the title bar, the text box and the bracket under it take the two colours, and
 * the bars, the strip above the title and the ropes are gold. So `titleAndType` is
 * everything that turns gold, solved as rectangles in the recipe, and the other masks
 * are the rest. Card Anvil does the blending, through its shared `rightHalf`; the
 * frame ships no two-colour art and no `rightHalf` of its own.
 *
 * The `border` mask is a stack of rectangles in the recipe, solved from
 * where every sheet is black in from the card's edge.
 * Vehicles use the Artifact sheet, with a P/T plate of their own.
 *
 * `build-print.ts` turns the PSD's red, green and gold to print's, and fills the
 * hole the PSD leaves for the holofoil stamp, as print's commons have it.
 */

/**
 * The gold parts are the artifact's silver on any artifact, as printed
 * (NEO 323), and gold on any other pair, dual lands too; otherwise the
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
  boxes: { ...boxes, ptImage: { x: 2418, y: 3812 } },
  frameAssets: { base, land, pt, crown: { base: crowns } },
  masks,
  sectionColors,
  /** Where the crowns were cut from the sheet (see the recipe). */
  crownConfig: { x: 219, y: 198 },
  /** The colorless sheet's text box is see-through, so its art runs down behind it. */
  colorArtOverrides: { c: { x: 250, y: 374, width: 2764, height: 3564 } },
};

/**
 * Planeswalkers, as on The Wandering Emperor (NEO 316), in two heights: for up to three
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
    layouts: {
      ...withToken(regular),
      normal_planeswalker: planeswalker,
    },
  },
} as const satisfies Frame;
