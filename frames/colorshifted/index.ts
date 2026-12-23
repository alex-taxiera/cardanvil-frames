import { type Frame, type LayoutConfig } from "@cardanvil/frame-kit";

import { boxes } from "./boxes";
import preview from "./preview.jpeg";
import * as base from "./regular/base";
import * as crowns from "./regular/crowns";
import * as land from "./regular/land";
import * as masks from "./regular/masks";
import * as nickname from "./regular/nickname";
import * as pt from "./regular/pt";

/**
 * Planar Chaos' colorshifted frame, converted from the Proxyshop template
 * (`colorshifted.psd`, Investigamer's plugin, rendered from CC and MSE assets)
 * with `frame-kit psd`, from `psd-recipe.json`.
 *
 * Every colour is one flattened layer in the PSD: background, pinlines, text
 * box and bars together. The template's two-colour layers blend both colours
 * under gold bars, which is frame-kit's gold two-colour composite, so the masks
 * are cut from the PSD's own shapes: `titleAndType` from the land bars,
 * `rules` from `TB Shape`, and `pinlines` the rest of the Gold layer. Card
 * Anvil blends through its shared `rightHalf`; the frame ships none.
 *
 * The Gold layer is drawn a little larger than the others (its art window and
 * bars sit a few pixels further out), so the art box is Gold's window, and a
 * two-colour card shows a hairline of Gold's bar rim where the colours meet
 * the bars.
 *
 * Every layer but Gold carries a faint wash (alpha up to 20, mostly about 5)
 * across the art window, which Proxyshop prints too, so the sheets keep it.
 *
 * The template has no land, colourless or vehicle frame. A land is its
 * colour's frame with the PSD's land bars; a colourless land is the Artifact
 * frame with them. Colourless and vehicle cards take the Artifact frame. A
 * hybrid gets gold bars, as the template draws its two-colour cards. There is
 * no gold crown, so a legendary gold card has none.
 *
 * The template has no nickname banner either, so a nicknamed card takes
 * Etched's (`regular/nickname`, M15's banner with hard edges), its strip
 * re-coloured to each sheet's pinline band, the flat colour between the title
 * bar and the art window. Colourless cards, colourless lands included, take the
 * Artifact sheet's, as their frame is the Artifact frame.
 */

/**
 * Where the crowns and P/T plates were cut from the sheet (see report.json).
 *
 * The crowns leave out the title bar, so a two-colour legend shows the gold bar
 * its own sheet has, as the PSD's two-colour crowns do.
 */
const crownConfig = { x: 192, y: 181 };
const ptImage = { x: 2402, y: 3881 };

/**
 * The pinline band under the title bar runs from y 540 to 561, and the art
 * window's black outline starts at 562. The banner's strip (its rows 12-24)
 * ends on the band's last row and its black edge starts on the outline's first,
 * as on Etched. Centred on the card, as M15's is.
 */
const nicknameConfig = { x: 377, y: 537 };

const regular: LayoutConfig = {
  boxes: { ...boxes, ptImage },
  frameAssets: { base, land, pt, crown: { base: crowns }, nickname },
  masks,
  crownConfig,
  nicknameConfig,
  hybridTitleMask: "titleAndType",
};

export const colorshiftedFrame = {
  name: "Colorshifted",
  description:
    "Planar Chaos' colorshifted frame, converted from Investigamer's Proxyshop template.",
  previewImage: preview,
  tags: ["Colorshifted"],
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
            width: 2530,
            textAlign: "center",
          },
        },
      },
    },
  },
} as const satisfies Frame;
