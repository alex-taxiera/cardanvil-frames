import { type Frame, type LayoutConfig } from "@cardanvil/frame-kit";

import * as base from "./base";
import { boxes, extraShortBoxes, shortBoxes } from "./boxes";
import divider from "./divider/divider.png";
import * as extraShort from "./extra-short";
import stardewValleyFont from "./font/stardew-valley.otf";
import * as nickname from "./nickname";
import preview from "./preview.png";
import * as pt from "./pt";
import * as short from "./short";

/**
 * A pixel-art frame from the SDV half of "TMNT & SDV Pixel.psd", converted
 * with `frame-kit psd` from `psd-recipe.json`.
 *
 * The PSD divides the mana cost from the title with a bar at a fixed place,
 * which holds one symbol. The frame draws that bar beside the cost instead
 * (`manaSlot`), so it moves left as the cost widens and the cost runs
 * right-aligned along the title bar. A card with no cost has no bar.
 *
 * The type line has the same bar in place of the em dash between its types
 * and subtypes (`typeLineDash`), as the game's cards do.
 *
 * The art is one colour scheme for every card, so each barrel maps every
 * colour to the same image. It is full art: the title bar, type line, rules
 * box and bottom band sit over the card's art, and the rules box is 70% opaque.
 *
 * The PSD is 2187 x 2975, the usual sheet at about 804 DPI, and the frame
 * declares that canvas rather than resampling the pixel art.
 *
 * Its three rules-box heights are the `frameVariant` setting: `normal` is the
 * PSD's `R Frame`, `short` its `S Frame` and `extra-short` its `XS Frame`.
 *
 * Text is set in "Stardew Valley" by RRDome
 * (https://fontstruct.com/fontstructions/show/1254619), shipped unmodified with
 * the designer's written permission. Its own licence (`font/license.txt`)
 * forbids redistribution, so that permission is what lets it ship; it covers
 * ASCII only, so curly quotes, and a type line's dash where the bar is not
 * drawn, fall back to Card Anvil's fonts.
 */

/**
 * The PSD's `Mana DIVIDER`, one white strip painted twice: the dark bar 15 px
 * left of the cost, spanning the title bar's inner border, and its light
 * bevel beside it, the tan's height.
 */
const manaDivider = [
  {
    src: divider,
    x: -15,
    y: 240,
    width: 11,
    height: 132,
    color: "#9e4123",
    manaSlot: true,
  },
  {
    src: divider,
    x: -26,
    y: 251,
    width: 11,
    height: 110,
    color: "#dc7f45",
    manaSlot: true,
  },
] as const;

/**
 * The PSD's `Set DIVIDER` in place of the type line's dash, the same strip
 * painted twice: the light bevel the tan's height, and the dark bar beside it
 * spanning the type bar's inner border. `y` is from the type box's top, so
 * it fits each rules-box height.
 */
const typeLineDash = {
  images: [
    { src: divider, x: 0, y: -11, width: 11, height: 143, color: "#dc7f45" },
    { src: divider, x: 11, y: -22, width: 11, height: 165, color: "#9e4123" },
  ],
} as const;

const shared = {
  frameAssets: { base, pt, nickname },
  // The tab hugs the true name: its 44 px ends as drawn, and the middle,
  // the same in every column, stretched to span the name an art pixel clear.
  // It sits an art pixel higher than the PSD puts it, over the title bar's
  // dark bottom edge, so it opens out of the bar as on the printed cards.
  nicknameConfig: {
    x: 275,
    y: 405,
    fitToName: { left: 44, right: 44, padding: 11 },
  },
  tintedImages: manaDivider,
  typeLineDash,
};

const regular: LayoutConfig = { ...shared, boxes };

const shortLayout: LayoutConfig = {
  ...shared,
  boxes: shortBoxes,
  frameAssets: { ...shared.frameAssets, base: short },
};

const extraShortLayout: LayoutConfig = {
  ...shared,
  boxes: extraShortBoxes,
  frameAssets: { ...shared.frameAssets, base: extraShort },
};

export const stardewValleyFrame = {
  name: "Stardew Valley",
  description:
    'A pixel-art frame inspired by Stardew Valley. Font: "Stardew Valley" by RRDome (fontstruct.com/fontstructions/show/1254619), included with permission.',
  previewImage: preview,
  tags: ["Custom"],
  fonts: [
    {
      family: "Stardew Valley",
      src: stardewValleyFont,
      postScriptName: "StardewValley",
    },
  ],
  config: {
    canvas: { width: 2187, height: 2975 },
    layouts: {
      normal: regular,
    },
    alternateLayouts: {
      short: { normal: shortLayout },
      "extra-short": { normal: extraShortLayout },
    },
  },
  templateSettings: {
    frameVariant: {
      type: "select",
      label: "Rules Box Height",
      defaultValue: "normal",
      options: ["normal", "short", "extra-short"],
    },
  },
} as const satisfies Frame;
