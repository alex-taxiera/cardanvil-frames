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
export const boxes = {
  /**
   * The art runs to the card's edge, behind the whole frame, and from behind the
   * title to the bottom of the text box, which show it.
   */
  art: { x: 0, y: 300, width: 3264, height: 3760 },
  /**
   * Right-aligned; its right edge is the PSD's `Mana Cost` layer's.
   */
  mana: { x: 385, y: 357, width: 2532, height: 177, fontSize: 55 },
  /**
   * BelerenProxy-Bold 156 px in the PSD.
   */
  title: {
    x: 386,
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
    x: 386,
    y: 2534,
    width: 2509,
    height: 144,
    fontSize: 99,
    color: "white",
  },
  /**
   * `Expansion Reference`: the symbol is fitted to its height, right-aligned.
   */
  setSymbol: { x: 2598, y: 2516, width: 300, height: 173 },
  /**
   * `Textbox Reference`, inset to the PSD's rules ink.
   */
  rules: {
    x: 394,
    y: 2774,
    width: 2476,
    height: 1181,
    fontSize: 112,
    color: "white",
  },
  /**
   * Covers the plate, because Card Anvil wraps the rules text around this box
   * rather than around the plate image. Its centre is where Proxyshop centres
   * the P/T ink.
   */
  pt: { x: 2190, y: 3851, width: 1075, height: 236, fontSize: 119 },
  /**
   * The PSD's `Legal` group: white, in the black border under the frame.
   */
  collectorInfo: {
    x: 327,
    y: 4040,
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
    x: 1958,
    y: 4089,
    width: 1000,
    height: 70,
    fontSize: 50,
    color: "white",
    textAlign: "right",
  },
} satisfies CardBoxes;

/**
 * The 2021 printing's: black text on parchment, so the art only has to reach
 * from the bottom of the title bar's surround.
 */
export const originalBoxes: CardBoxes = {
  ...boxes,
  art: { x: 0, y: 560, width: 3264, height: 3500 },
  /** Its symbols are rings of ink, printed without a shadow (see `index.ts`). */
  mana: { ...boxes.mana, shadow: false },
  title: { ...boxes.title, color: "black" },
  type: { ...boxes.type, color: "black" },
  rules: { ...boxes.rules, color: "black" },
};
