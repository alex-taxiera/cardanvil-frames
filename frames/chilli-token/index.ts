import { type Frame, type LayoutConfig } from "@cardanvil/frame-kit";

import * as base from "./base";
import { boxes } from "./boxes";
import * as crowns from "./crowns";
import * as land from "./land";
import footFirst from "./lines/foot-first.png";
import footSecond from "./lines/foot-second.png";
import plateFill from "./lines/plate-fill.png";
import plateLine from "./lines/plate-line.png";
import * as masks from "./masks";
import preview from "./preview.jpeg";

/**
 * A full-art token frame of flat coloured lines, converted from Chilli Axe's
 * Proxyshop template (`chilli-token.psd`) with `frame-kit psd`, from
 * `psd-recipe.json`. It is a custom design, not a printed one, and has tokens
 * only.
 *
 * The PSD has a fade and a type line for each length of text: full, one line and
 * none. Here one text box shrinks to fit (`rulesSlide`), and its fade goes with
 * it. The `frameVariant` setting's "no text" style is the PSD's `None`, which has
 * no text box at all, and its type line at the very foot.
 *
 * The fade is painted over the frame, so the lines round the foot and the P/T
 * plate are painted again over it, in the card's colours. `build-art.ts` takes
 * those pieces out of the PSD's sheets, and the top of a legend's, which is the
 * crown here. A pair is halved all over, as in the PSD.
 */

/** The PSD's line colours. */
const palette = {
  w: "#f8f4f0",
  u: "#006dae",
  b: "#393431",
  r: "#de3c23",
  g: "#006d42",
  m: "#efd16b",
  a: "#bbc9d5",
  c: "#e6e7e9",
  l: "#a59684",
  v: "#bbc9d5",
} as const;

const line = (part: 0 | 1) => ({ palette, maxParts: 2, part });

/** The fade, between the frame's side lines and down past its foot. */
const fade = (start: number, solid: number, height: number) =>
  ({
    x: 282,
    y: start,
    width: 2701,
    height,
    anchor: "type",
    color: "#000000",
    opacity: [
      { at: 0, opacity: 0 },
      { at: (solid - start) / height, opacity: 0.75 },
      { at: 1, opacity: 0.75 },
    ],
  }) as const;

const token: LayoutConfig = {
  boxes,
  frameAssets: { base, land, crown: { base: crowns } },
  masks,
  /** The whole frame follows the card's colours, a coloured artifact's too. */
  sectionColors: [{ sections: ["base"], color: { from: "pinlines" } }],
  /** Where a legend's top was cut from its sheet (see `build-art.ts`). */
  crownConfig: { x: 222, y: 208 },
  gradients: [fade(-105, 25, 1025)],
  tintedImages: [
    { src: footFirst, x: 253, y: 3680, color: line(0) },
    { src: footSecond, x: 1452, y: 3680, color: line(1) },
    {
      src: plateFill,
      x: 2452,
      y: 3828,
      color: "#000000",
      showWith: "powerToughness",
    },
    {
      src: plateLine,
      x: 2457,
      y: 3833,
      color: line(1),
      showWith: "powerToughness",
    },
  ],
  /** One line of text leaves the type line where the PSD's `One Line` has it. */
  rulesSlide: {
    padding: 200,
    step: 1,
    maxSteps: 480,
    boxes: ["type", "setSymbol"],
  },
};

const { rules: _, ...boxesWithoutRules } = boxes;

/** The type line at the foot, beside the P/T plate, and the fade behind it. */
const noText: LayoutConfig = {
  ...token,
  boxes: {
    ...boxesWithoutRules,
    type: { ...boxes.type, x: 784, y: 3804, width: 1686 },
    setSymbol: { ...boxes.setSymbol, x: 2230, y: 3821 },
  },
  gradients: [fade(-84, 86, 266)],
  rulesSlide: undefined,
};

export const chilliTokenFrame = {
  name: "Chilli Token",
  description:
    "A full-art token frame with a text box that fits its text, converted from Chilli Axe's Proxyshop template.",
  previewImage: preview,
  tags: ["Custom", "Token", "Full Art"],
  config: {
    layouts: { token },
    alternateLayouts: { "no text": { token: noText } },
  },
  templateSettings: {
    frameVariant: {
      type: "select",
      label: "Style",
      defaultValue: "normal",
      options: ["normal", "no text"],
    },
  },
} as const satisfies Frame;
