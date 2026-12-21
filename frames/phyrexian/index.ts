import { type Frame, type LayoutConfig } from "@cardanvil/frame-kit";

import { boxes } from "./boxes";
import preview from "./preview.jpeg";
import * as base from "./regular/base";
import * as land from "./regular/land";
import * as masks from "./regular/masks";
import * as pt from "./regular/pt";

/**
 * The Phyrexian Secret Lair showcase frame, converted from Investigamer's
 * Proxyshop template (`phyrexian.psd`) with `frame-kit psd`, from
 * `psd-recipe.json`.
 *
 * Each colour is one `Pinlines & Textbox` layer — frame, title and type bars
 * and text box together — over a shared black border. The PSD's two-colour
 * layers blend the frame and text box across the card but keep the bars gold,
 * which is frame-kit's gold two-colour composite: `pinlines` and `rules` are
 * the layer outside the bars, `titleAndType` the bars. The bars are part of the
 * same layer, so their mask is a stack of rectangles in the recipe, solved from
 * where every two-colour layer draws the same pixels, with each edge on the
 * bar's black outline. Card Anvil blends through its shared `rightHalf`; the
 * frame ships none.
 *
 * Hybrid cards get gold bars (`c2` is the Gold sheet), as the PSD's pairs
 * have them. Vehicles use the Artifact sheet and plate: the PSD has neither.
 *
 * Lands use the PSD's `Land Pinlines & Textbox` layers, whose text box is
 * darker. Its two-colour land layers blend the bars too, which frame-kit's
 * composite cannot: a dual land's bars are the Gold land's.
 *
 * The PSD has no legendary crown, and Proxyshop draws legendary cards as any
 * other; so does this frame.
 */

/** Where the P/T plates were cut from the sheet (see report.json). */
const ptImage = { x: 2290, y: 3829 };

const regular: LayoutConfig = {
  boxes: { ...boxes, ptImage },
  frameAssets: { base, land, pt },
  masks,
  hybridTitleMask: "titleAndType",
};

export const phyrexianFrame = {
  name: "Phyrexian",
  description:
    "The Phyrexian Secret Lair showcase frame, converted from Investigamer's Proxyshop template.",
  previewImage: preview,
  tags: ["Showcase", "Phyrexian"],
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
            width: 2492,
            textAlign: "center",
          },
        },
      },
    },
  },
} as const satisfies Frame;
