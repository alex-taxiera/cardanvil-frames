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
  art: { x: 238, y: 609, width: 2792, height: 1915 },
  /**
   * Right-aligned; its right edge is the PSD's `Mana Cost` layer's.
   */
  mana: { x: 376, y: 434, width: 2535, height: 177, fontSize: 55 },
  /**
   * BelerenProxy-Bold 156 px in the PSD.
   */
  title: {
    x: 396,
    y: 452,
    width: 2252,
    height: 172,
    fontSize: 119.5,
    color: "white",
  },
  /**
   * 132 px in the PSD. Card Anvil fits a long line to the set symbol, so
   * the box runs the bar's whole length.
   */
  type: {
    x: 393,
    y: 2540,
    width: 2463,
    height: 144,
    fontSize: 101.5,
    color: "white",
  },
  /**
   * `Expansion Reference`: the symbol is fitted to its height, right-aligned.
   */
  setSymbol: { x: 2570, y: 2521, width: 300, height: 168 },
  /**
   * `Textbox Reference`, inset to the PSD's rules ink.
   */
  rules: {
    x: 404,
    y: 2842,
    width: 2460,
    height: 1050,
    fontSize: 112,
    color: "white",
  },
  /**
   * Covers the plate, because Card Anvil wraps the rules text around this box
   * rather than around the plate image. Its centre is where Proxyshop centres
   * the P/T ink.
   */
  pt: {
    x: 2418,
    y: 3818,
    width: 593,
    height: 290,
    fontSize: 119,
    color: "white",
  },
  /**
   * The PSD's `Legal` group: white, in the black border under the frame.
   */
  collectorInfo: {
    x: 327,
    y: 4080,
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
    x: 2008,
    y: 4140,
    width: 1000,
    height: 70,
    fontSize: 50,
    color: "white",
    textAlign: "right",
  },
};
