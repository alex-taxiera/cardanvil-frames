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
   * From behind the title bar's lower corners to the type bar.
   */
  art: { x: 246, y: 520, width: 2772, height: 1980 },
  /** Right-aligned; its right edge is the PSD's `Mana Cost` layer's. */
  mana: { x: 384, y: 356, width: 2528, height: 177, fontSize: 55 },
  /** BelerenProxy-Bold 156 px in the PSD. */
  title: {
    x: 390,
    y: 376,
    width: 2300,
    height: 172,
    fontSize: 117,
    color: "white",
  },
  /** 132 px in the PSD. */
  type: {
    x: 388,
    y: 2548,
    width: 2510,
    height: 144,
    fontSize: 99,
    color: "white",
  },
  /** `Expansion Reference`: the symbol is fitted to its height, right-aligned. */
  setSymbol: { x: 2598, y: 2534, width: 300, height: 157 },
  /** `Textbox Reference`, inset to the PSD's rules ink. */
  rules: {
    x: 394,
    y: 2791,
    width: 2476,
    height: 1110,
    fontSize: 112,
    color: "white",
  },
  /**
   * Covers the plate, because Card Anvil wraps the rules text around this box
   * rather than around the plate image.
   */
  pt: {
    x: 2453,
    y: 3841,
    width: 537,
    height: 281,
    fontSize: 119,
    color: "white",
  },
  /** The PSD's `Legal` group: white, in the black border under the frame. */
  collectorInfo: {
    x: 324,
    y: 4055,
    width: 2000,
    height: 150,
    fontSize: 50,
    color: "white",
  },
  /** A nicknamed card's real name, under the P/T plate and right-aligned to it. */
  nicknameTitle: {
    x: 1970,
    y: 4112,
    width: 1000,
    height: 70,
    fontSize: 50,
    color: "white",
    textAlign: "right",
  },
};
