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
 * Multiverse Legends' neon Kamigawa showcase frame, converted from
 * TorresVisuals' Proxyshop template (`TorresNeon.psd`) with `frame-kit psd`,
 * from `psd-recipe.json`. `build-print.ts` opens up its sheets where the PSD has
 * a card's art baked in, behind the name and down the sides of the art, and makes
 * the text box see-through and the tabs under the name lit, as they are printed.
 *
 * Every colour is one flat layer: frame, bars and text box together. The frame was first
 * printed in Kamigawa: Neon Dynasty (NEO 363-405), and `build-neo.ts` turns the PSD's
 * colours to those cards', fills the hole for the holofoil stamp, and splits the mask of
 * the frame in two: a card of two colours has a text box in both (`pinlines`) in gold
 * bars and rails (`titleAndType`), as printed (NEO 361, 396). Multiverse Legends' two
 * cards (MUL 14, 15) are mono-black. Card Anvil does the blending, through its shared
 * `rightHalf`.
 *
 * The PSD has no vehicle sheet, so vehicles use the Artifact one, and no land
 * P/T plate, so lands without a colour use the Colorless one.
 */

/** The bars are gold on any pair, dual lands too; otherwise the card is one colour. */
const sectionColors: LayoutConfig["sectionColors"] = [
  {
    sections: ["titleAndType"],
    color: "m",
    when: { pinlines: { 1: ["w", "u", "b", "r", "g"] } },
  },
  { sections: ["titleAndType"], color: { from: "pinlines" } },
];

const regular: LayoutConfig = {
  boxes: { ...boxes, ptImage: { x: 2421, y: 3853 } },
  frameAssets: { base, land, pt, crown: { base: crowns } },
  masks,
  sectionColors,
  /** Where the crowns were cut from the sheet (see the recipe). */
  crownConfig: { x: 600, y: 205 },
};

/**
 * Planeswalkers, as on Tezzeret (NEO 376), in two heights: for up to three
 * abilities, and for four, whose box is the same one drawn taller. The sheets are the
 * regular ones with the crest taken out of the box and the crown drawn in, as every
 * planeswalker is legendary. The art runs down behind the abilities.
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
    staticTextPaddingX: -96,
    textPaddingRight: 40,
  },
};

export const neonFrame = {
  name: "Neon",
  description:
    "Multiverse Legends' neon Kamigawa showcase frame, converted from TorresVisuals' Proxyshop template.",
  previewImage: preview,
  tags: ["Showcase", "Kamigawa", "Multiverse Legends"],
  config: {
    layouts: {
      normal: regular,
      normal_planeswalker: planeswalker,
      /** A token has no cost, so its title centers across the bar. */
      token: {
        ...regular,
        boxes: {
          ...regular.boxes,
          title: { ...boxes.title, width: 2524, textAlign: "center" },
        },
      },
    },
  },
} as const satisfies Frame;
