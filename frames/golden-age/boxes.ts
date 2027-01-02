import { type CardBoxes } from "@cardanvil/frame-kit";

/**
 * Where everything sits on the card.
 *
 * Absolute pixels on the 3264 x 4440 canvas — the full printed sheet *including
 * bleed*, 2.72 x 3.7 in at 1200 DPI, so `y: 0` is in the bleed. The source PSD
 * is that same sheet, so its coordinates carry over 1:1.
 *
 * Starting values came from the PSD's reference and text layers; positions were
 * then matched to Proxyshop renders of the same cards, measured on the ink.
 * Font sizes are the PSD's effective type size in px x 0.75.
 */
export const boxes: CardBoxes = {
  /**
   * The PSD's `Art Frame`.
   */
  art: { x: 357, y: 587, width: 2550, height: 1875 },
  /**
   * Right-aligned; its right edge is the PSD's `Mana Cost` layer's.
   */
  mana: { x: 380, y: 357, width: 2532, height: 177, fontSize: 55 },
  /**
   * Beleren2016-Bold 156 px in the PSD.
   */
  title: {
    x: 386,
    y: 374,
    width: 2300,
    height: 172,
    fontSize: 117,
    color: "white",
  },
  /**
   * 132 px in the PSD. Card Anvil fits a long line to the set symbol, so
   * the box runs the bar's whole length.
   */
  type: {
    x: 386,
    y: 2534,
    width: 2509,
    height: 144,
    fontSize: 99,
    color: "white",
  },
  /**
   * `Expansion Reference`: the symbol is fitted to its height, right-aligned.
   */
  setSymbol: { x: 2598, y: 2520, width: 300, height: 164 },
  /**
   * `Textbox Reference`, inset to the PSD's rules ink.
   */
  rules: {
    x: 394,
    y: 2774,
    width: 2476,
    height: 1181,
    fontSize: 112,
    color: "white",
  },
  /**
   * Covers the plate, because Card Anvil wraps the rules text around this box
   * rather than around the plate image. Its centre is where Proxyshop centres
   * the P/T ink.
   */
  pt: {
    x: 2451,
    y: 3840,
    width: 491,
    height: 253,
    fontSize: 119,
    color: "white",
  },
  /**
   * The PSD's `Legal` group: white, in the black border under the frame.
   */
  collectorInfo: {
    x: 334,
    y: 4045,
    width: 2000,
    height: 150,
    fontSize: 50,
    color: "white",
  },
  /**
   * A nicknamed card's real name, under the P/T plate. Right-aligned to the
   * plate's right edge so a long name runs left, into the border.
   */
  nicknameTitle: {
    x: 1942,
    y: 4095,
    width: 1000,
    height: 70,
    fontSize: 50,
    color: "white",
    textAlign: "right",
  },
};

/** The translucent style's art runs behind the bars and the text box, to the frame's edges. */
export const translucentBoxes: CardBoxes = {
  ...boxes,
  art: { x: 290, y: 320, width: 2684, height: 3680 },
};

/** The full-art style, whose type bar is under the text box. */
export const fullArtBoxes: CardBoxes = {
  /**
   * The PSD's `Full Art Frame`: the art runs behind the bars and the text box.
   */
  art: { x: 250, y: 248, width: 2764, height: 3760 },
  /**
   * Right-aligned; its right edge is the PSD's `Mana Cost` layer's.
   */
  mana: { x: 380, y: 354, width: 2526, height: 177, fontSize: 55 },
  /**
   * BelerenProxy-Bold 156 px in the PSD.
   */
  title: {
    x: 377,
    y: 356,
    width: 2300,
    height: 172,
    fontSize: 117,
    color: "white",
  },
  /**
   * 132 px in the PSD. Card Anvil fits a long line to the set symbol, so
   * the box runs the bar's whole length.
   */
  type: {
    x: 371,
    y: 3813,
    width: 2517,
    height: 144,
    fontSize: 99,
    color: "white",
  },
  /**
   * `Expansion Reference`: the symbol is fitted to its height, right-aligned.
   */
  setSymbol: { x: 2589, y: 3810, width: 300, height: 149 },
  /**
   * `Textbox Reference`, inset to the PSD's rules ink.
   */
  rules: {
    x: 392,
    y: 2956,
    width: 2481,
    height: 746,
    fontSize: 116,
    color: "white",
  },
  /**
   * Covers the plate, because Card Anvil wraps the rules text around this box
   * rather than around the plate image. Its centre is where Proxyshop centres
   * the P/T ink.
   */
  pt: {
    x: 2437,
    y: 3990,
    width: 499,
    height: 240,
    fontSize: 119,
    color: "white",
  },
  /**
   * The PSD's `Legal` group: white, in the black border under the frame.
   */
  collectorInfo: {
    x: 334,
    y: 4051,
    width: 2000,
    height: 150,
    fontSize: 50,
    color: "white",
  },
  /**
   * A nicknamed card's real name, under the P/T plate. Right-aligned to the
   * plate's right edge so a long name runs left, into the border.
   */
  nicknameTitle: {
    x: 1936,
    y: 4180,
    width: 1000,
    height: 70,
    fontSize: 50,
    color: "white",
    textAlign: "right",
  },
};
