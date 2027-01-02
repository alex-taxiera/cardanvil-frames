import { type CardBoxes } from "@cardanvil/frame-kit";

/**
 * Where everything sits on the card.
 *
 * Absolute pixels on the 3264 x 4440 canvas — the full printed sheet *including
 * bleed*, 2.72 x 3.7 in at 1200 DPI, so `y: 0` is in the bleed. The source PSD
 * is that same sheet, so its coordinates carry over 1:1.
 *
 * Starting values came from the PSD's reference and text layers. Font sizes are
 * the PSD's type size in px x 0.75.
 */
export const boxes: CardBoxes = {
  /**
   * From behind the upper bar to the bottom of the text box, so the art shows
   * behind the name and the rules as it does on the printed cards.
   */
  art: { x: 246, y: 270, width: 2771, height: 3750 },
  /** Right-aligned; its right edge is the PSD's `Mana Cost` layer's. */
  mana: { x: 372, y: 380, width: 2528, height: 177, fontSize: 55 },
  /** BelerenProxy-Bold 156 px in the PSD. */
  title: {
    x: 386,
    y: 391,
    width: 2284,
    height: 172,
    fontSize: 119,
    color: "white",
  },
  /** 132 px in the PSD. */
  type: {
    x: 388,
    y: 2551,
    width: 2498,
    height: 144,
    fontSize: 100,
    color: "white",
  },
  /** `Expansion Reference`: the symbol is fitted to its height, right-aligned. */
  setSymbol: { x: 2574, y: 2534, width: 300, height: 159 },
  /** `Textbox Reference`, inset to the PSD's rules ink. */
  rules: {
    x: 382,
    y: 2817,
    width: 2476,
    height: 1077,
    fontSize: 112,
    color: "white",
  },
  /**
   * Covers the plate, because Card Anvil wraps the rules text around this box
   * rather than around the plate image.
   */
  pt: {
    x: 2432,
    y: 3840,
    width: 585,
    height: 281,
    fontSize: 119,
    color: "white",
  },
  /** The PSD's `Legal` group: white, in the black border under the frame. */
  collectorInfo: {
    x: 328,
    y: 4056,
    width: 2000,
    height: 150,
    fontSize: 50,
    color: "white",
  },
  /** A nicknamed card's real name, under the P/T plate and right-aligned to it. */
  nicknameTitle: {
    x: 2010,
    y: 4116,
    width: 1000,
    height: 70,
    fontSize: 50,
    color: "white",
    textAlign: "right",
  },
};
