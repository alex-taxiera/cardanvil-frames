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
  art: { x: 413, y: 582, width: 2433, height: 1960 },
  /**
   * Right-aligned; its right edge is the PSD's `Mana Cost` layer's.
   */
  mana: { x: 380, y: 375, width: 2551, height: 177, fontSize: 55 },
  /**
   * BelerenProxy-Bold 157 px in the PSD.
   */
  title: {
    x: 332,
    y: 389,
    width: 2300,
    height: 172,
    fontSize: 118,
    color: "white",
  },
  /**
   * 134 px in the PSD. Card Anvil fits a long line to the set symbol, so
   * the box runs the bar's whole length.
   */
  type: {
    x: 350,
    y: 2604,
    width: 2575,
    height: 144,
    fontSize: 100,
    color: "white",
  },
  /**
   * The symbol is fitted to its height, right-aligned. Larger than the PSD's
   * `Expansion Reference` and further from the bar's end, as printed.
   */
  setSymbol: { x: 2572, y: 2585, width: 318, height: 169 },
  /**
   * `Textbox Reference`, inset to the PSD's rules ink.
   */
  rules: { x: 383, y: 2878, width: 2496, height: 1028, fontSize: 113 },
  /**
   * Covers the plate, because Card Anvil wraps the rules text around this box
   * rather than around the plate image. Its centre is where Proxyshop centres
   * the P/T ink. White on a vehicle's dark plate, as printed (KHM 315).
   */
  pt: {
    x: 2409,
    y: 3807,
    width: 638,
    height: 329,
    fontSize: 105,
    overrides: [{ when: { frameColor: "v" }, style: { color: "white" } }],
  },
  /**
   * The PSD's `Legal` group: white, in the black border under the frame.
   */
  collectorInfo: {
    x: 289,
    y: 4062,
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
    x: 2047,
    y: 4144,
    width: 1000,
    height: 70,
    fontSize: 50,
    color: "white",
    textAlign: "right",
  },
};
