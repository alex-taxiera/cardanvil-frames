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
   * The window and the translucent text box under it.
   */
  art: { x: 328, y: 588, width: 2608, height: 2972 },
  /**
   * Right-aligned; its right edge is the PSD's `Mana Cost` layer's.
   */
  mana: { x: 380, y: 342, width: 2526, height: 177, fontSize: 55 },
  /**
   * BelerenProxy-Bold 156 px in the PSD.
   */
  title: { x: 376, y: 356, width: 2300, height: 172, fontSize: 117 },
  /**
   * 132 px in the PSD. Card Anvil fits a long line to the set symbol, so
   * the box runs the bar's whole length.
   */
  type: { x: 372, y: 3598, width: 2513, height: 144, fontSize: 99 },
  /**
   * `Expansion Reference`: the symbol is fitted to its height, right-aligned.
   */
  setSymbol: { x: 2588, y: 3580, width: 300, height: 170 },
  /**
   * `Textbox Reference`, inset to the rules ink on printed cards.
   */
  rules: { x: 385, y: 2652, width: 2494, height: 842, fontSize: 112 },
  /**
   * Covers the plate, because Card Anvil wraps the rules text around this box
   * rather than around the plate image. Its centre is where Proxyshop centres
   * the P/T ink. White on the dark vehicle plate.
   */
  pt: {
    x: 2441,
    y: 3798,
    width: 573,
    height: 342,
    fontSize: 119,
    overrides: [{ when: { frameColor: "v" }, style: { color: "white" } }],
  },
  /**
   * The PSD's `Legal` group: white, in the black border under the frame.
   */
  collectorInfo: {
    x: 328,
    y: 4054,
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
    x: 1992,
    y: 4142,
    width: 1000,
    height: 70,
    fontSize: 50,
    color: "white",
    textAlign: "right",
  },
};
