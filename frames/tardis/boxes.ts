import { type CardBoxes } from "@cardanvil/frame-kit";

/**
 * How the printed cards set names and type lines: Card Anvil's own Gill Sans,
 * in capitals. Its bold is condensed, so it is drawn in its medium weight.
 */
const lettering = {
  fontFamily: "Gill Sans",
  fontWeight: "normal",
  uppercase: true,
} as const;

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
   * Sized to the printed names' capitals; the PSD's own font is Beleren.
   */
  title: {
    x: 379,
    y: 364,
    width: 2278,
    height: 172,
    fontSize: 119,
    ...lettering,
    color: "white",
  },
  /**
   * Sized to the printed short lines, like the title. Card Anvil fits a long
   * line to the set symbol, so the box runs the bar's whole length.
   */
  type: {
    x: 381,
    y: 2521,
    width: 2502,
    height: 144,
    fontSize: 99,
    ...lettering,
    color: "white",
  },
  /**
   * The largest square inside the ring, with the symbol in its middle. The
   * clear outline draws nothing; it keeps a long type line off the ring.
   */
  setSymbol: {
    x: 2722,
    y: 2520,
    width: 164,
    height: 164,
    align: "center",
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
