import { type Frame, type LayoutConfig } from "@cardanvil/frame-kit";

import * as base from "./base";
import { boxes, extraShortBoxes, shortBoxes } from "./boxes";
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
 * which holds one symbol. The frame leaves it out and lets the cost run
 * right-aligned along the title bar instead.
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
 * ASCII only, so a type line's dash and curly quotes fall back to Card Anvil's
 * fonts.
 */

const shared = {
  frameAssets: { base, pt, nickname },
  // An art pixel higher than the PSD puts it, over the title bar's dark
  // bottom edge, so the tab opens out of the bar as on the printed cards.
  nicknameConfig: { x: 275, y: 405 },
} satisfies Partial<LayoutConfig>;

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
