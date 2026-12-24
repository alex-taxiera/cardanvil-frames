import { type Frame, type LayoutConfig } from "@cardanvil/frame-kit";

import { boxes } from "./boxes";
import preview from "./preview.jpeg";
import * as base from "./regular/base";
import * as crowns from "./regular/crowns";
import * as land from "./regular/land";
import * as masks from "./regular/masks";
import * as pt from "./regular/pt";

/**
 * The Innistrad: Double Feature showcase frame, converted from Investigamer's
 * Proxyshop template (`double-feature.psd`, from Warpdandy's Proximity
 * assets) with `frame-kit psd`, from `psd-recipe.json`.
 *
 * Each colour is one Background layer: a hand-drawn outline in the colour
 * around black bars, with a shared black text box and border on top. Only the
 * outline changes colour. The PSD's two-colour layers blend it across the card,
 * but two-colour cards were printed gold (DBL 223, 230, 240), so gold is the
 * default and the `multicolorFrame` setting brings the blend back. Dual lands
 * were printed blended (DBL 266, 267) and always are.
 *
 * The masks are for frame-kit's gold two-colour composite: `pinlines` is the
 * Background shape outside the bars and text box, `rules` the text box,
 * `titleAndType` the bars. Card Anvil blends through its shared `rightHalf`;
 * the frame ships none.
 *
 * Lands have sheets of their own, which `build-lands.ts` draws: the PSD gives
 * them the same brush strokes, but they were printed with grey stone and a thin
 * line in their colours (DBL 260-267, 528-534), or no line when colourless. The
 * edges of the bars are in `pinlines` so that a dual land's line blends whole.
 *
 * The Gold layer's art window is 17 px narrower on each side than the other
 * colours', and carries a few faint stray marks inside it; the sheet keeps
 * both, as Proxyshop prints them. Any card built on the Gold sheet shows them,
 * two-colour cards included.
 */

/** Where the crowns and P/T plates were cut from the sheet (see report.json). */
const crownConfig = { x: 3, y: 2 };
const ptImage = { x: 2486, y: 3881 };

/**
 * The `multicolorFrame` setting's options, as the dropdown shows them, the same
 * as Card Anvil's Retro frame:
 *
 * - Default: hybrids are halved between their colours, every other multicolour
 *   card is gold.
 * - Split Frame: every two-colour card is halved.
 * - Gold Frame: every multicolour card is gold.
 *
 * Split Frame needs no rule: halving is what Card Anvil does with the masks.
 */
const multicolorFrameOptions = {
  default: "Default",
  split: "Split Frame",
  gold: "Gold Frame",
} as const;

const sectionColors: LayoutConfig["sectionColors"] = [
  /** An artifact is the artifact colour whatever its colours, as printed (DBL 111, 142, 487). A vehicle keeps them (DBL 427). */
  {
    sections: ["pinlines", "rules", "titleAndType", "crown"],
    color: "a",
    when: { frameColor: "a" },
  },
  {
    sections: ["pinlines", "rules", "crown"],
    color: "m",
    when: {
      settings: { multicolorFrame: multicolorFrameOptions.default },
      frameColor: "m",
      hybrid: false,
    },
  },
  {
    sections: ["base", "pinlines", "rules", "titleAndType", "crown"],
    color: "m",
    when: {
      settings: { multicolorFrame: multicolorFrameOptions.gold },
      frameColor: "m",
    },
  },
];

const regular: LayoutConfig = {
  boxes: { ...boxes, ptImage },
  frameAssets: { base, land, pt, crown: { base: crowns } },
  masks,
  crownConfig,
  hybridTitleMask: "titleAndType",
  sectionColors,
};

export const doubleFeatureFrame = {
  name: "Double Feature",
  description:
    "The Innistrad: Double Feature showcase frame, converted from Investigamer's Proxyshop template.",
  previewImage: preview,
  tags: ["Showcase", "Innistrad Double Feature"],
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
  templateSettings: {
    multicolorFrame: {
      type: "select",
      label: "Multicolor Frame",
      helperText:
        "Split Frame splits every two-color card down the middle. Gold Frame prints hybrids on gold too. Three or more colors are always gold.",
      defaultValue: multicolorFrameOptions.default,
      options: Object.values(multicolorFrameOptions),
    },
  },
} as const satisfies Frame;
