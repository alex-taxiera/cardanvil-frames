import { type Frame, type LayoutConfig } from "@cardanvil/frame-kit";

import { boxes } from "./boxes";
import preview from "./preview.jpeg";
import * as base from "./regular/base";
import * as crowns from "./regular/crowns";
import * as land from "./regular/land";
import * as masks from "./regular/masks";
import * as pt from "./regular/pt";

/**
 * Modern Horizons 2's Sketch showcase frame, converted from the Proxyshop
 * template (`sketch.psd`, by Nelynes and Investigamer) with `frame-kit psd`,
 * from `psd-recipe.json`.
 *
 * On a two-colour card the PSD blends the pinlines and the text box but keeps
 * the bars and the background gold, so those come from the Gold sheet. The masks
 * are the PSD's own layer shapes: `titleAndType` is the bars, and `pinlines` and
 * `rules` split its one pinlines-and-text-box layer. Card Anvil does the
 * blending; the frame ships no two-colour art.
 *
 * The two colours meet in a paint splatter, as printed, so the frame ships a
 * `rightHalf` of its own (`build-right-half.ts` solves it from the PSD's pair
 * layers). The PSD splits its crowns with the same splatter. An app older than
 * contract 1.22 splits the crown with its own soft fade instead.
 *
 * Hybrid cards get the Land bars (`c2` is the Land sheet) and a two-colour
 * background, as Proxyshop draws them.
 *
 * The PSD has one Land sheet and no coloured ones, so every land uses it, as in
 * Proxyshop. Vehicles use the Artifact sheet and P/T plate.
 *
 * The `border` mask is a stack of rectangles in the recipe, solved from
 * where every sheet is black in from the card's edge.
 */

const regular: LayoutConfig = {
  boxes: { ...boxes, ptImage: { x: 2374, y: 3821 } },
  frameAssets: { base, land, pt, crown: { base: crowns } },
  masks,
  /** Where the crowns were cut from the sheet (see the recipe). */
  crownConfig: { x: 130, y: 115 },
  hybridTitleMask: "titleAndType",
  /** An artifact's P/T plate is the artifact one whatever its colours, as printed (MH2 328, 341, 360). */
  sectionColors: [{ sections: ["pt"], color: "a", when: { frameColor: "a" } }],
};

/** The layouts a card uses. A token has no cost, so its title centers across the bar. */
function withToken(card: LayoutConfig) {
  return {
    normal: card,
    token: {
      ...card,
      boxes: {
        ...card.boxes,
        title: { ...card.boxes.title, width: 2500, textAlign: "center" },
      },
    },
  } satisfies Record<string, LayoutConfig>;
}

export const sketchFrame = {
  name: "Sketch",
  description:
    "Modern Horizons 2's Sketch showcase frame, converted from Nelynes and Investigamer's Proxyshop template.",
  previewImage: preview,
  tags: ["Showcase", "Modern Horizons 2", "Sketch"],
  config: {
    layouts: withToken(regular),
  },
} as const satisfies Frame;
