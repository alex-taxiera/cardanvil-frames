import { type CardBoxes, type LayoutConfig } from "@cardanvil/frame-kit";

import { boxes as regularBoxes } from "../boxes";
import { sectionColors } from "../section-colors";
import * as abilities from "./abilities";
import * as base from "./base";
import * as masks from "./masks";
import * as tall from "./tall";
import * as tallMasks from "./tall-masks";

/**
 * The planeswalker layout, converted from `ArtDecoPW.psd` with
 * `psd-recipe.planeswalker.json`.
 *
 * Every sheet has the crown and the starting loyalty badge, and its translucent text box over
 * art that runs the card's whole height. Four abilities use the PSD's taller
 * box (`tall`), which has no Artifact layer, so artifacts use the Colorless one
 * there.
 *
 * Proxyshop tears the text box into grey bands, one per ability. Card Anvil
 * places its bands and the loyalty badges by one `x`, and here the badges hang
 * further left than the bands start, so the bands are off and a soft shade
 * marks where each ability begins instead.
 */

const art = { x: 250, y: 403, width: 2764, height: 3626 };

/** `y` is the title bar's; the type bar and the text box move together, and the PSD sets
 * the taller frame's mana cost a little lower. */
const planeswalkerBoxes = (
  typeY: number,
  symbolY: number,
  abilitiesY: number,
  manaY: number,
): CardBoxes => ({
  art,
  mana: { ...regularBoxes.mana, x: 372, y: manaY },
  title: { ...regularBoxes.title, x: 378, y: 362 },
  type: { ...regularBoxes.type, x: 354, y: typeY, width: 2544 },
  setSymbol: { x: 2598, y: symbolY, width: 300, height: 173 },
  /**
   * `x` hangs the badges where the PSD has them: the widest ends 138 px into
   * this box. Down to the text box's bottom edge.
   */
  abilities: {
    x: 481,
    y: abilitiesY,
    width: 2426,
    height: 3985 - abilitiesY,
    fontSize: 103.125,
  },
  /** The number, centered in the badge the sheets carry. */
  startingLoyalty: {
    x: 2531,
    y: 3828,
    width: 460,
    height: 282,
    fontSize: 168,
  },
  collectorInfo: regularBoxes.collectorInfo,
  nicknameTitle: {
    x: 1991,
    y: 4104,
    width: 1000,
    height: 70,
    fontSize: 50,
    color: "white",
    textAlign: "right",
  },
});

export const planeswalker: LayoutConfig = {
  boxes: planeswalkerBoxes(2533, 2516, 2760, 343),
  tallBoxes: planeswalkerBoxes(2280, 2262, 2512, 357),
  frameAssets: { base, tall, planeswalker: abilities },
  masks,
  tallMasks,
  sectionColors,
  planeswalkerConfig: {
    abilitySpacing: 0,
    separatorHeight: 0,
    textPaddingX: 190,
    staticTextPaddingX: -66,
    textPaddingRight: 15,
    abilityBacking: false,
    abilityDivider: {
      x: 357,
      y: 0,
      width: 2550,
      height: 170,
      direction: "vertical",
      color: "#000000",
      opacity: [
        { at: 0, opacity: 0.2 },
        { at: 1, opacity: 0 },
      ],
    },
    plusBadgeOffsetY: 11,
    zeroBadgeOffsetY: 29,
    minusBadgeOffsetY: 42,
    abilityFill: 0.74,
  },
};
