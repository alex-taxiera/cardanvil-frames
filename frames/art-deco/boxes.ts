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
  art: { x: 261, y: 509, width: 2744, height: 1963 },
  /**
   * Right-aligned; its right edge is the PSD's `Mana Cost` layer's.
   */
  mana: { x: 379, y: 367, width: 2532, height: 177, fontSize: 55 },
  /**
   * BelerenProxy-Bold 156 px in the PSD.
   */
  title: {
    x: 395,
    y: 377,
    width: 2291,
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
    y: 2525,
    width: 2504,
    height: 144,
    fontSize: 101.5,
    color: "white",
  },
  /**
   * `Expansion Reference`: the symbol is fitted to its height, right-aligned.
   */
  setSymbol: { x: 2613, y: 2514, width: 300, height: 167 },
  /**
   * `Textbox Reference`, inset to the PSD's rules ink.
   */
  rules: { x: 394, y: 2782, width: 2476, height: 1184, fontSize: 112 },
  /**
   * Covers the plate, because Card Anvil wraps the rules text around this box
   * rather than around the plate image. Its centre is where Proxyshop centres
   * the P/T ink.
   */
  pt: {
    x: 2429,
    y: 3828,
    width: 563,
    height: 250,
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
    x: 1992,
    y: 4094,
    width: 1000,
    height: 70,
    fontSize: 50,
    color: "white",
    textAlign: "right",
  },
};

/** A planeswalker's art runs down behind its abilities. */
const walkerArt = { x: 261, y: 480, width: 2744, height: 3500 };

/** A planeswalker's boxes, with its bars where the printed Elspeth has them. */
export const walkerBoxes: CardBoxes = {
  art: walkerArt,
  mana: { x: 379, y: 362, width: 2532, height: 177, fontSize: 55 },
  title: {
    x: 395,
    y: 377,
    width: 2291,
    height: 172,
    fontSize: 119.5,
    color: "white",
  },
  type: {
    x: 393,
    y: 2525,
    width: 2504,
    height: 144,
    fontSize: 101.5,
    color: "white",
  },
  setSymbol: { x: 2613, y: 2510, width: 300, height: 167 },
  abilities: { x: 503, y: 2722, width: 2380, height: 1238, fontSize: 106.25 },
  startingLoyalty: {
    x: 2528,
    y: 3800,
    width: 460,
    height: 293,
    fontSize: 150,
    color: "white",
  },
  collectorInfo: boxes.collectorInfo,
};

/** Two abilities are set larger. */
export const twoAbilityBoxes: CardBoxes = {
  ...walkerBoxes,
  abilities: { x: 503, y: 2722, width: 2380, height: 1238, fontSize: 112.5 },
};

/** Four abilities have a taller box, its type bar 280 px higher. */
export const tallBoxes: CardBoxes = {
  art: walkerArt,
  mana: { x: 379, y: 362, width: 2532, height: 177, fontSize: 55 },
  title: {
    x: 395,
    y: 377,
    width: 2291,
    height: 172,
    fontSize: 119.5,
    color: "white",
  },
  type: {
    x: 393,
    y: 2245,
    width: 2504,
    height: 144,
    fontSize: 101.5,
    color: "white",
  },
  setSymbol: { x: 2613, y: 2230, width: 300, height: 167 },
  abilities: { x: 503, y: 2442, width: 2380, height: 1518, fontSize: 84.375 },
  startingLoyalty: {
    x: 2528,
    y: 3800,
    width: 460,
    height: 293,
    fontSize: 150,
    color: "white",
  },
  collectorInfo: boxes.collectorInfo,
};
