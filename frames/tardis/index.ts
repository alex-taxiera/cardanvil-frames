import { type Frame, type LayoutConfig } from "@cardanvil/frame-kit";

import { boxes } from "./boxes";
import preview from "./preview.jpeg";
import * as base from "./regular/base";
import * as crowns from "./regular/crowns";
import * as land from "./regular/land";
import * as masks from "./regular/masks";
import * as pt from "./regular/pt";

/**
 * Doctor Who's TARDIS showcase frame, converted from WarpDandy's Proxyshop
 * template (`Tardis.psd`) with `frame-kit psd`, from `psd-recipe.json`.
 *
 * Every colour shares the police box, and only the pinlines down its sides change.
 *
 * Every colour is one flat layer: frame, bars and text box together. The PSD's
 * two-colour layers are its colours' own halves, bars included, so `pinlines`
 * and `rules` between them cover the whole frame and there is no
 * `titleAndType` mask: a two-colour card is one colour's sheet faded into the
 * other's. Card Anvil does the blending, through its shared `rightHalf`; the
 * frame ships no two-colour art and no `rightHalf` of its own.
 *
 * The `border` mask is a stack of rectangles in the recipe, solved from
 * where every sheet is black in from the card's edge.
 * The set symbol sits in the ring at the end of the type bar. There is one
 * P/T plate for every colour. The PSD has no vehicle crown, so a legendary vehicle
 * uses the Artifact one.
 *
 * Names and type lines are in Gill Sans capitals, as printed. An app older than
 * contract 1.22 draws them as written, in Gill Sans's condensed bold, and sets
 * the symbol against the right of its ring.
 */

const regular: LayoutConfig = {
  boxes: { ...boxes, ptImage: { x: 2395, y: 3819 } },
  frameAssets: { base, land, pt, crown: { base: crowns } },
  masks,
  /** Where the crowns were cut from the sheet (see the recipe). */
  crownConfig: { x: 359, y: 217 },
};

/** The layouts a card uses. A token has no cost, so its title centers across the bar. */
function withToken(card: LayoutConfig) {
  return {
    normal: card,
    token: {
      ...card,
      boxes: {
        ...card.boxes,
        title: { ...card.boxes.title, width: 2550, textAlign: "center" },
      },
    },
  } satisfies Record<string, LayoutConfig>;
}

export const tardisFrame = {
  name: "Tardis",
  description:
    "Doctor Who's TARDIS showcase frame, converted from WarpDandy's Proxyshop template.",
  previewImage: preview,
  tags: ["Showcase", "Doctor Who", "Universes Beyond"],
  config: {
    layouts: withToken(regular),
  },
} as const satisfies Frame;
