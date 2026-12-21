import { type Frame, type LayoutConfig } from "@cardanvil/frame-kit";

import { boxes } from "./boxes";
import preview from "./preview.jpeg";
import * as base from "./regular/base";
import * as crowns from "./regular/crowns";
import * as land from "./regular/land";
import * as masks from "./regular/masks";
import body from "./regular/masks/pinlines.png";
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
 * An artifact's body, crown and nickname banner are the artifact colour
 * whatever its colours, as on the printed cards and in Proxyshop, and so is its
 * P/T plate (Proxyshop draws that in the card's colours), except a vehicle's,
 * which is the vehicle plate. Only its text box and bars take the card's
 * colours. The body is the `pinlines` mask, which Card Anvil fills with the
 * card's colours, so `sectionColors` says otherwise.
 *
 * The text box follows the pinlines, as Proxyshop's does, so a gold pair splits
 * both across its two colours and keeps gold title bars. Proxyshop draws a mono
 * land exactly as the mono card of its colour, so the land set is the base
 * sheets; dual lands take Land title bars through `titleAndType`.
 *
 * The template has no nickname banner, so a nicknamed card borrows M15's
 * (`regular/nickname`, from Card-Anvil/frames' frame-m15), recoloured: every
 * pixel of M15's banner is its strip colour scaled toward black, so each was
 * re-tinted to the same scale of this frame's body colour (the recipe's
 * `pin`), keeping its alpha. Its translucent black inside is unchanged. Its
 * anti-aliased edges were then snapped to whole pixels (colour to strip or
 * black, alpha to clear, the inside's 179, or opaque), because this frame's
 * own edges are hard and a soft grey edge shows against a light body. Clear
 * pixels carry the colour of their nearest visible one, so a resample that
 * does not premultiply alpha cannot draw a dark line along the strip's edge.
 */

/** Where the crowns and P/T plates were cut from the sheet (see report.json). */
const crownConfig = { x: 226, y: 200 };
const ptImage = { x: 2408, y: 3840 };

/**
 * The banner's coloured strip (rows 12-24) ends where the body band under the
 * title bar does, at y 585, and its black edge starts on the art outline's
 * first row, 586. Centred on the card, as M15's is.
 */
const nicknameConfig = { x: 377, y: 561 };

/**
 * An artifact's or vehicle's body, crown and nickname banner in the artifact
 * colour, and an artifact's P/T plate; a vehicle keeps the vehicle plate, as
 * printed (ACR Jackdaw). An artifact land's frame colour is the land's, so it
 * keeps its colours.
 */
const artifactSections: LayoutConfig["sectionColors"] = [
  {
    sections: ["pinlines", "crown", "nickname"],
    color: "a",
    when: { frameColor: ["a", "v"] },
  },
  { sections: ["pt"], color: "a", when: { frameColor: "a" } },
];

/**
 * The body in the artifact colour (the recipe's `pin` for `a`), for Card
 * Anvil releases older than frame contract 1.15, which drop
 * `sectionColors`. On a newer one the body is already that colour and this
 * paints it again, changing nothing. The body is one flat colour, so painting
 * its mask is exactly the artifact sheet's body.
 */
const artifactBody = {
  src: body,
  x: 0,
  y: 0,
  color: "#c2d2dd",
  when: { frameColor: ["a", "v"] },
} as const;

const regular: LayoutConfig = {
  boxes: { ...boxes, ptImage },
  frameAssets: { base, land, pt, crown: { base: crowns }, nickname },
  masks,
  crownConfig,
  nicknameConfig,
  hybridTitleMask: "titleAndType",
  sectionColors: artifactSections,
  tintedImages: [artifactBody],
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
      /** A token has no cost, so its title centers across the whole bar. */
      token: {
        ...regular,
        boxes: {
          ...regular.boxes,
          title: {
            ...regular.boxes.title,
            width: 2494,
            textAlign: "center",
          },
        },
      },
    },
  },
} as const satisfies Frame;
