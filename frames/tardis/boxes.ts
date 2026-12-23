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
  art: { x: 342, y: 645, width: 2575, height: 1807 },
  /**
   * Right-aligned; its right edge is the PSD's `Mana Cost` layer's.
   */
  mana: { x: 380, y: 369, width: 2535, height: 177, fontSize: 55 },
  /**
   * BelerenProxy-Bold 156 px in the PSD.
   */
  title: {
    x: 357,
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
    x: 337,
    y: 2535,
    width: 2546,
    height: 144,
    fontSize: 99,
    color: "white",
  },
  /**
   * The largest square inside the ring. Card Anvil right-aligns a symbol in its
   * box, so a square keeps most of them centred. The clear outline draws nothing;
   * it keeps a long type line off the ring.
   */
  setSymbol: {
    x: 2722,
    y: 2520,
    width: 164,
    height: 164,
    outlineColor: "transparent",
    outlineWidth: 90,
  },
  /**
   * `Textbox Reference`, inset to the PSD's rules ink.
   */
  rules: {
    x: 394,
    y: 2823,
    width: 2474,
    height: 1078,
    fontSize: 112,
    color: "white",
  },
  /**
   * Covers the plate, because Card Anvil wraps the rules text around this box
   * rather than around the plate image. Its centre is where Proxyshop centres
   * the P/T ink.
   */
  pt: {
    x: 2395,
    y: 3774,
    width: 655,
    height: 386,
    fontSize: 119,
    color: "white",
  },
  /**
   * The PSD's `Legal` group: white, in the black border under the frame.
   */
  collectorInfo: {
    x: 324,
    y: 4042,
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
    x: 1994,
    y: 4162,
    width: 1000,
    height: 70,
    fontSize: 50,
    color: "white",
    textAlign: "right",
  },
};
