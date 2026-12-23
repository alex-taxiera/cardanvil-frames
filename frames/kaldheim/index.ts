import { type Frame, type LayoutConfig } from "@cardanvil/frame-kit";

import { boxes } from "./boxes";
import preview from "./preview.jpeg";
import * as base from "./regular/base";
import * as land from "./regular/land";
import * as masks from "./regular/masks";
import * as pt from "./regular/pt";

/**
 * Kaldheim's Viking showcase frame, converted from the Proxyshop template
 * (`kaldheim.psd`, by FeuerAmeise and Investigamer) with `frame-kit psd`, from
 * `psd-recipe.json`.
 *
 * Each colour is one layer. On a two-colour card the PSD blends the outline and
 * the text box but keeps the wooden bars and the carvings gold, which is
 * frame-kit's gold two-colour composite: the recipe renders the PSD's two-colour
 * layers only to find those gold pixels and carve them out of `pinlines` and
 * `rules`. Card Anvil does the blending, through its shared `rightHalf`; the
 * frame ships no two-colour art. `titleAndType` is the bars, a stack of
 * rectangles in the recipe solved from the same renders, and so is `border`.
 *
 * Hybrid cards get gold bars (`c2` is the Gold sheet), as the PSD's pairs have.
 * Lands have sheets of their own, with a darker text box. The PSD has no legendary
 * crown, and Proxyshop draws legendary cards as any other; so does this frame.
 */

const regular: LayoutConfig = {
  boxes: { ...boxes, ptImage: { x: 2436, y: 3812 } },
  frameAssets: { base, land, pt },
  masks,
  hybridTitleMask: "titleAndType",
  /** The colorless sheet's text box is see-through, so its art runs down behind it. */
  colorArtOverrides: { c: { x: 300, y: 344, width: 2659, height: 3621 } },
  /**
   * A colourless vehicle keeps the vehicle colours throughout, as Proxyshop
   * draws it. A coloured one takes its colour everywhere but the carvings and
   * the P/T plate, as printed (KHM 315).
   */
  sectionColors: [
    {
      sections: ["pinlines", "rules", "titleAndType"],
      color: "v",
      when: { frameColor: "v", pinlines: "a" },
    },
  ],
};

/** The layouts a card uses. A token has no cost, so its title centers across the bar. */
function withToken(card: LayoutConfig) {
  return {
    normal: card,
    token: {
      ...card,
      boxes: {
        ...card.boxes,
        title: { ...card.boxes.title, width: 2600, textAlign: "center" },
      },
    },
  } satisfies Record<string, LayoutConfig>;
}

export const kaldheimFrame = {
  name: "Kaldheim",
  description:
    "Kaldheim's Viking showcase frame, converted from FeuerAmeise and Investigamer's Proxyshop template.",
  previewImage: preview,
  tags: ["Showcase", "Kaldheim"],
  config: {
    layouts: withToken(regular),
  },
} as const satisfies Frame;
