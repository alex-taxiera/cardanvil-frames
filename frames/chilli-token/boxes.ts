import { type CardBoxes } from "@cardanvil/frame-kit";

/**
 * Where everything sits on the token, with its text box at its tallest.
 *
 * Absolute pixels on the 3264 x 4440 canvas — the full printed sheet *including
 * bleed*, 2.72 x 3.7 in at 1200 DPI, so `y: 0` is in the bleed. The source PSD
 * is that same sheet, so its coordinates carry over 1:1.
 *
 * Starting values came from the PSD's reference and text layers. Font sizes are
 * the PSD's type size in px x 0.75.
 */
export const boxes: CardBoxes = {
  /** The PSD's `Full Art Frame`, to the inside of the foot's line. */
  art: { x: 251, y: 243, width: 2762, height: 3720 },
  /** The PSD has no mana cost, and a token no use for one. */
  mana: { x: 720, y: 366, width: 1824, height: 177, fontSize: 55 },
  /** `Name Reference Non-Legendary`; BelerenSmallCaps-Bold 179 px in the PSD. */
  title: {
    x: 720,
    y: 355,
    width: 1824,
    height: 200,
    fontSize: 134,
    fontFamily: "Beleren Small Caps",
    color: "#edcb54",
    textAlign: "center",
  },
  /** BelerenSmallCaps-Bold 112 px in the PSD. */
  type: {
    x: 340,
    y: 3045,
    width: 2584,
    height: 144,
    fontSize: 84,
    fontFamily: "Beleren Small Caps",
    color: "white",
    textAlign: "center",
  },
  /** The PSD has none; it goes at the end of the type line. */
  setSymbol: { x: 2700, y: 3062, width: 220, height: 110 },
  /** PlantinMTPro 141 px in the PSD. Kept clear of the foot's curved corners. */
  rules: {
    x: 430,
    y: 3200,
    width: 2404,
    height: 680,
    fontSize: 106,
    color: "white",
  },
  /**
   * Covers the plate, because Card Anvil wraps the rules text around this box
   * rather than around the plate image.
   */
  pt: {
    x: 2440,
    y: 3828,
    width: 573,
    height: 281,
    fontSize: 119,
    color: "white",
  },
  /** The PSD's `Legal` group: white, in the black border under the frame. */
  collectorInfo: {
    x: 328,
    y: 4032,
    width: 2000,
    height: 150,
    fontSize: 50,
    color: "white",
  },
};
