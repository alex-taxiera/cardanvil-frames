import { type Frame, type LayoutConfig } from "@cardanvil/frame-kit";

import { boxes } from "./boxes";
import preview from "./preview.png";
import * as base from "./regular/base";
import * as crowns from "./regular/crowns";
import * as land from "./regular/land";
import * as masks from "./regular/masks";
import * as nickname from "./regular/nickname";
import * as pt from "./regular/pt";

/**
 * Commander Legends' etched showcase frame, converted from the Proxyshop
 * template (`etched.psd`, by Warpdandy, Kyle of CC and Investigamer) with
 * `frame-kit psd`, from `psd-recipe.json`.
 *
 * Proxyshop colours this frame's body in code, so the export fills it from the
 * template's own colour map, one sheet per colour. Two-colour cards blend
 * through Card Anvil's shared `rightHalf`, as its crowns and nickname banners
 * do, so all three split in one place; the frame ships no `rightHalf` of its
 * own, though Proxyshop's blend sits a little further left.
 *
 * The text box follows the pinlines, as Proxyshop's does, so a gold pair splits
 * both across its two colours and keeps gold title bars. Proxyshop draws a mono
 * land exactly as the mono card of its colour, so the land set is the base
 * sheets; dual lands take Land title bars through `titleAndType`.
 *
 * The template has no nickname banner, so a nicknamed card borrows M15's
 * (`regular/nickname`, copied from Card-Anvil/frames' frame-m15): its strip
 * colours are within a few values of this frame's for every colour but
 * artifact, colourless and land, and its inside is translucent black.
 */

/** Where the crowns and P/T plates were cut from the sheet (see report.json). */
const crownConfig = { x: 226, y: 200 };
const ptImage = { x: 2408, y: 3840 };

/**
 * The banner's coloured strip (rows 12-24) ends where the body band under the
 * title bar does, at y 587, and its black edge lands on the art outline.
 * Centred on the card, as M15's is.
 */
const nicknameConfig = { x: 377, y: 563 };

const regular: LayoutConfig = {
  boxes: { ...boxes, ptImage },
  frameAssets: { base, land, pt, crown: { base: crowns }, nickname },
  masks,
  crownConfig,
  nicknameConfig,
  hybridTitleMask: "titleAndType",
};

export const etchedFrame = {
  name: "Etched",
  description:
    "Commander Legends' etched showcase, converted from the Proxyshop template by Warpdandy, Kyle of CC and Investigamer.",
  previewImage: preview,
  tags: ["Showcase", "Etched"],
  config: {
    layouts: {
      normal: regular,
      token: regular,
    },
  },
} as const satisfies Frame;
