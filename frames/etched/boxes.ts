import { type CardBoxes } from "@cardanvil/frame-kit";

/**
 * Where everything sits on the card.
 *
 * Absolute pixels on the 3264 x 4440 canvas — the full printed sheet *including
 * bleed*, 2.72 x 3.7 in at 1200 DPI, so `y: 0` is in the bleed. The source PSD
 * is that same sheet, so its coordinates carry over 1:1.
 *
 * Starting values came from the PSD's reference and text layers (see
 * `frame-kit psd assets`, `boxes.draft.ts`): each text box is centred on the
 * ink of the PSD's sample text, and font sizes are the PSD's effective type
 * size in px x 0.75. Positions were then matched to Proxyshop renders of the
 * same cards, measured on the ink. `fontSize` is in points; the renderer
 * converts. Every line of text on this frame is white, as in the PSD.
 */
export const boxes: CardBoxes = {
  /** `Art Frame` in the PSD. The frame art is transparent inside it. */
  art: { x: 360, y: 592, width: 2544, height: 1862 },

  /** Right-aligned; its right edge is the PSD's `Mana Cost` layer's. */
  mana: { x: 380, y: 354, width: 2532, height: 177, fontSize: 55 },
  /** BelerenProxy Bold in the PSD. */
  title: {
    x: 385,
    y: 366,
    width: 2300,
    height: 172,
    fontSize: 117,
    color: "white",
  },
  /**
   * BelerenProxy Bold in the PSD. Runs to the set symbol's right edge:
   * Card Anvil fits a long line to wherever the symbol starts, then cuts off
   * whatever is past this box, so a narrow symbol needs the room.
   */
  type: {
    x: 398,
    y: 2538,
    width: 2492,
    height: 144,
    fontSize: 99,
    color: "white",
  },

  /** `Expansion Reference`: the symbol is fitted to its height, right-aligned. */
  setSymbol: { x: 2590, y: 2516, width: 300, height: 176 },

  /** `Textbox Reference`, a little inset. PlantinMTPro in the PSD. */
  rules: {
    x: 400,
    y: 2790,
    width: 2464,
    height: 1164,
    fontSize: 112,
    color: "white",
  },

  /**
   * Covers the plate, because Card Anvil wraps the rules text around this box
   * rather than around the plate image. Its centre is where Proxyshop centres
   * the P/T ink, which puts its top 3 px below the plate's.
   */
  pt: {
    x: 2408,
    y: 3843,
    width: 616,
    height: 266,
    fontSize: 119,
    color: "white",
  },

  /**
   * A nicknamed card's real name, in the borrowed M15 banner: M15's own box,
   * moved up with the banner (14 px higher here than on M15).
   */
  nicknameTitle: {
    x: 580,
    y: 592,
    width: 2106,
    height: 140,
    fontSize: 70,
    color: "white",
  },

  /** The PSD's `Legal` group: white, in the black border under the frame. */
  collectorInfo: {
    x: 327,
    y: 4037,
    width: 2000,
    height: 160,
    fontSize: 50,
    color: "white",
  },
};
