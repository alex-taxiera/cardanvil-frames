import { type Frame, type LayoutConfig } from "@cardanvil/frame-kit";

import { boxes, transformBackBoxes, transformBoxes } from "./boxes";
import preview from "./preview.jpeg";
import * as base from "./regular/base";
import * as crowns from "./regular/crowns";
import * as land from "./regular/land";
import * as masks from "./regular/masks";
import * as pt from "./regular/pt";
import * as backBase from "./transform/back/base";
import * as backDfcIcons from "./transform/icons/back";
import * as frontDfcIcons from "./transform/icons/front";

/**
 * Crimson Vow's showcase frame, converted from Investigamer's Crimson Fang
 * Proxyshop template (`crimson-fang.psd`) with `frame-kit psd`, from
 * `psd-recipe.json`.
 *
 * Every image is a composite exported from the PSD itself. Two-colour cards
 * blend through Card Anvil's shared `rightHalf`, as its crowns and nickname
 * banners do, so they all split in one place. The recipe still solves the
 * PSD's own blend from its two-colour layers, to check the art and to carve
 * gold-only ornaments out of the colour masks, but ships no mask of it.
 */

/** Where the crowns and PT plates were cut from the sheet (see report.json). */
const crownConfig = { x: 375, y: 206 };
const ptImage = { x: 2415, y: 3835 };

const regular: LayoutConfig = {
  boxes: { ...boxes, ptImage },
  frameAssets: { base, land, pt, crown: { base: crowns } },
  masks,
  crownConfig,
  hybridTitleMask: "titleAndType",
};

/**
 * Transform faces. The front is the regular frame with the DFC mark; the back
 * swaps in the PSD's MDFC textbox. Lands keep their land frame on both faces,
 * as Proxyshop does.
 */
const transform: LayoutConfig = {
  ...regular,
  boxes: { ...transformBoxes, ptImage },
  frameAssets: { ...regular.frameAssets, dfcIconSet: frontDfcIcons },
  backFrameAssets: {
    base: backBase,
    land,
    pt,
    crown: { base: crowns },
    dfcIconSet: backDfcIcons,
  },
  backMasks: masks,
  backBoxes: { ...transformBackBoxes, ptImage },
};

/**
 * Modal DFCs: the transform faces without the DFC mark. The template has no
 * flipside badges, so the other face's details are not shown.
 */
const modalDfc: LayoutConfig = {
  ...regular,
  backFrameAssets: { base: backBase, land, pt, crown: { base: crowns } },
  backMasks: masks,
  backBoxes: { ...boxes, ptImage },
};

export const crimsonFangFrame = {
  name: "Crimson Fang",
  description:
    "The Crimson Vow showcase frame, adapted from Investigamer's Crimson Fang Proxyshop template.",
  previewImage: preview,
  tags: ["Showcase", "Innistrad Fang"],
  config: {
    layouts: {
      normal: regular,
      /** A token has no cost, so its title centers across the whole bar. */
      token: {
        ...regular,
        boxes: {
          ...regular.boxes,
          title: {
            ...regular.boxes.title,
            width: 2486,
            textAlign: "center",
          },
        },
      },
      transform,
      modal_dfc: modalDfc,
    },
  },
} as const satisfies Frame;
