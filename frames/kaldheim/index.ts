import {
  type Frame,
  type LayoutConfig,
  type TintedImage,
} from "@cardanvil/frame-kit";

import { boxes, modalBackBoxes, modalBoxes } from "./boxes";
import * as iconBack from "./modal/iconBack";
import * as iconFront from "./modal/iconFront";
import * as tabBack from "./modal/tabBack";
import * as tabFront from "./modal/tabFront";
import preview from "./preview.jpeg";
import * as base from "./regular/base";
import * as land from "./regular/land";
import * as masks from "./regular/masks";
import * as pt from "./regular/pt";
import * as ptCorners from "./regular/ptCorners";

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
 * The P/T plate splits too, but not in halves: a two-colour card's is gold with
 * its left corners in the first colour and its right ones in the second, as
 * printed. `ptCorners` paints them under a Gold plate whose corners are only
 * wood grain, which `build-pt-corners.ts` makes from the plates.
 *
 * Hybrid cards get gold bars (`c2` is the Gold sheet), as the PSD's pairs have.
 * Lands have sheets of their own, with a darker text box. The PSD has no legendary
 * crown, and Proxyshop draws legendary cards as any other; so does this frame.
 *
 * `build-print.ts` turns the PSD's blue and green to print's.
 */

/** The top-left corner of the P/T plate, and of the corners under it. */
const plate = { x: 2436, y: 3812 };

/**
 * A side's corners of the Gold P/T plate: the first colour's on the left, the
 * second's on the right, gold on a card of three or more. Every other plate is
 * opaque there, so it hides them. `build-pt-corners.ts` prints the palette.
 */
const paintCorners = (src: string, part: 0 | 1): TintedImage => ({
  src,
  ...plate,
  color: {
    palette: {
      w: "#9f8d7b",
      u: "#1f4353",
      b: "#34312b",
      r: "#941b00",
      g: "#194c32",
      m: "#edd074",
    },
    maxParts: 2,
    part,
  },
  showWith: "powerToughness",
});

const regular: LayoutConfig = {
  boxes: { ...boxes, ptImage: plate },
  frameAssets: { base, land, pt },
  masks,
  hybridTitleMask: "titleAndType",
  tintedImages: [
    paintCorners(ptCorners.left, 0),
    paintCorners(ptCorners.right, 1),
  ],
  /** The colorless sheet's text box is see-through, so its art runs down behind it. */
  colorArtOverrides: { c: { x: 300, y: 344, width: 2659, height: 3621 } },
  /**
   * A colourless vehicle keeps the vehicle colours throughout, as Proxyshop
   * draws it. A coloured one takes its colour everywhere but the carvings and
   * the P/T plate, as printed (KHM 315).
   */
  sectionColors: [
    /** A hybrid's plate is a two-colour one, to go with its gold bars. */
    { sections: ["pt"], color: "m", when: { frameColor: "m" } },
    {
      sections: ["pinlines", "rules", "titleAndType"],
      color: "v",
      when: { frameColor: "v", pinlines: "a" },
    },
  ],
};

/**
 * The gods of Kaldheim (KHM 299-318): each face has an icon before its name, and a tab
 * at its foot that names the other side, dark on the front and pale on the back. Both
 * are drawn to match the printed cards, with the grain of the frame's own wood.
 */
const modalDfc: LayoutConfig = {
  ...regular,
  boxes: { ...modalBoxes, ptImage: plate },
  frameAssets: {
    ...regular.frameAssets,
    dfcIconColorSet: iconFront,
    flipside: tabFront,
  },
  backBoxes: { ...modalBackBoxes, ptImage: plate },
  backFrameAssets: {
    ...regular.frameAssets,
    dfcIconColorSet: iconBack,
    flipside: tabBack,
  },
  backMasks: masks,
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
    layouts: { ...withToken(regular), modal_dfc: modalDfc },
  },
} as const satisfies Frame;
