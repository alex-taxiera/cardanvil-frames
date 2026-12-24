import { type CardBoxes } from "@cardanvil/frame-kit";

/**
 * Where everything sits on the card.
 *
 * Absolute pixels on the 3264 x 4440 canvas — the full printed sheet *including
 * bleed*, 2.72 x 3.7 in at 1200 DPI, so `y: 0` is in the bleed. The source PSD
 * is that same sheet, so its coordinates carry over 1:1.
 *
 * Starting values came from the PSD's reference and text layers (see
 * `frame-kit psd assets`, `boxes.draft.ts`). This template shares its text
 * layers with Crimson Fang's, so each box started from the offset from the
 * PSD's ink that Crimson Fang's tuned box has; positions were then matched to
 * Proxyshop renders of the same cards, measured on the ink. Font sizes are the
 * PSD's effective type size in px x 0.75. `fontSize` is in points; the
 * renderer converts.
 *
 * Every piece of text in the PSD is white: the bars, the text box and the P/T
 * plates are all black.
 */
export const boxes: CardBoxes = {
  /** The art window every sheet but Gold's has; Gold's is narrower. */
  art: { x: 384, y: 622, width: 2501, height: 1867 },

  /** Right-aligned; its right edge is the PSD's `Mana Cost` layer's. */
  mana: { x: 380, y: 375, width: 2532, height: 177, fontSize: 55 },
  /** BelerenProxy Bold 156 px in the PSD. */
  title: {
    x: 386,
    y: 394,
    width: 2300,
    height: 172,
    fontSize: 117,
    color: "white",
  },
  /**
   * BelerenProxy Bold 132 px in the PSD. Runs to the set symbol's right edge:
   * Card Anvil fits a long line to wherever the symbol starts, then cuts off
   * whatever is past this box, so a narrow symbol needs the room.
   */
  type: {
    x: 385,
    y: 2559,
    width: 2513,
    height: 144,
    fontSize: 99,
    color: "white",
  },

  /** `Expansion Reference`: the symbol is fitted to its height, right-aligned. */
  setSymbol: { x: 2598, y: 2541, width: 300, height: 173 },

  /** `Textbox Reference`, a little inset. PlantinMTPro 150 px in the PSD. */
  rules: {
    x: 393,
    y: 2790,
    width: 2482,
    height: 1190,
    fontSize: 112,
    color: "white",
  },

  /**
   * Covers the plate (art from x 2487, y 3882), because Card Anvil wraps the
   * rules text around this box rather than around the plate image. Its centre
   * is where Proxyshop centres the P/T ink. Every plate is dark, the vehicle's
   * included, so the text is white throughout.
   */
  pt: {
    x: 2487,
    y: 3882,
    width: 480,
    height: 213,
    fontSize: 119,
    color: "white",
  },

  /** The PSD's `Legal` group: white, in the black border under the frame. */
  collectorInfo: {
    x: 327,
    y: 4059,
    width: 2000,
    height: 150,
    fontSize: 50,
    color: "white",
  },

  /**
   * A nicknamed card's real name, under the P/T plate, on the same line as the
   * collector info's second line. Right-aligned to the plate's right edge so a
   * long name runs left, into the border, rather than off the card.
   */
  nicknameTitle: {
    x: 1954,
    y: 4142,
    width: 1000,
    height: 70,
    fontSize: 50,
    color: "white",
    textAlign: "right",
  },
};
