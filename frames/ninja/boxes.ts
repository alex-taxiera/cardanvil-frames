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
  art: { x: 249, y: 586, width: 2768, height: 1870 },
  /**
   * Right-aligned; its right edge is the PSD's `Mana Cost` layer's.
   */
  mana: { x: 386, y: 348, width: 2528, height: 177, fontSize: 55 },
  /**
   * BelerenProxy-Bold 156 px in the PSD.
   */
  title: {
    x: 390,
    y: 367,
    width: 2276,
    height: 172,
    fontSize: 119.5,
    color: "white",
  },
  /**
   * 132 px in the PSD. Card Anvil fits a long line to the set symbol, so
   * the box runs the bar's whole length.
   */
  type: {
    x: 392,
    y: 2529,
    width: 2511,
    height: 144,
    fontSize: 101,
    color: "white",
  },
  /**
   * `Expansion Reference`: the symbol is fitted to its height, right-aligned.
   */
  setSymbol: { x: 2612, y: 2503, width: 300, height: 173 },
  /**
   * `Textbox Reference`, inset to the PSD's rules ink.
   */
  rules: {
    x: 404,
    y: 2791,
    width: 2476,
    height: 1077,
    fontSize: 112,
    color: "white",
  },
  /**
   * Covers the plate, because Card Anvil wraps the rules text around this box
   * rather than around the plate image. Its centre is where Proxyshop centres
   * the P/T ink.
   */
  pt: {
    x: 2423,
    y: 3824,
    width: 585,
    height: 281,
    fontSize: 119,
    color: "white",
  },
  /**
   * The PSD's `Legal` group: white, in the black border under the frame.
   */
  collectorInfo: {
    x: 337,
    y: 4041,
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
    y: 4098,
    width: 1000,
    height: 70,
    fontSize: 50,
    color: "white",
    textAlign: "right",
  },
};

/** The glitch style. */
export const glitchBoxes: CardBoxes = {
  /**
   * The art runs to the card's sides, wider than the PSD's `Art Frame`.
   */
  art: { x: 0, y: 554, width: 3264, height: 1934 },
  /**
   * Right-aligned; its right edge is the PSD's `Mana Cost` layer's.
   */
  mana: { x: 380, y: 348, width: 2541, height: 177, fontSize: 55 },
  /**
   * BelerenProxy-Bold 156 px in the PSD.
   */
  title: {
    x: 396,
    y: 361,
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
    x: 378,
    y: 2527,
    width: 2528,
    height: 144,
    fontSize: 99,
    color: "white",
  },
  /**
   * `Expansion Reference`: the symbol is fitted to its height, right-aligned.
   */
  setSymbol: { x: 2607, y: 2503, width: 300, height: 173 },
  /**
   * `Textbox Reference`, inset to the PSD's rules ink.
   */
  rules: {
    x: 403,
    y: 2778,
    width: 2476,
    height: 1086,
    fontSize: 112,
    color: "white",
  },
  /**
   * Covers the plate, because Card Anvil wraps the rules text around this box
   * rather than around the plate image. Its centre is where Proxyshop centres
   * the P/T ink.
   */
  pt: {
    x: 2445,
    y: 3809,
    width: 585,
    height: 281,
    fontSize: 119,
    color: "white",
  },
  /**
   * The PSD's `Legal` group: white, in the black border under the frame.
   */
  collectorInfo: {
    x: 337,
    y: 4041,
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
    x: 2007,
    y: 4093,
    width: 1000,
    height: 70,
    fontSize: 50,
    color: "white",
    textAlign: "right",
  },
};

/**
 * The borderless style: the regular boxes, moved with the template, which sits one
 * pixel left and eight down.
 */
export const borderlessBoxes: CardBoxes = {
  /** The art fills the card, down to the black at its foot. */
  art: { x: 0, y: 0, width: 3264, height: 4060 },
  mana: { x: 379, y: 362, width: 2528, height: 177, fontSize: 55 },
  title: {
    x: 365,
    y: 373,
    width: 2300,
    height: 172,
    fontSize: 117,
    color: "white",
  },
  type: {
    x: 365,
    y: 2542,
    width: 2537,
    height: 144,
    fontSize: 99,
    color: "white",
  },
  setSymbol: { x: 2603, y: 2524, width: 300, height: 173 },
  rules: {
    x: 403,
    y: 2799,
    width: 2476,
    height: 1077,
    fontSize: 112,
    color: "white",
  },
  pt: {
    x: 2445,
    y: 3822,
    width: 585,
    height: 281,
    fontSize: 119,
    color: "white",
  },
  collectorInfo: {
    x: 337,
    y: 4041,
    width: 2000,
    height: 150,
    fontSize: 50,
    color: "white",
  },
  nicknameTitle: {
    x: 2008,
    y: 4098,
    width: 1000,
    height: 70,
    fontSize: 50,
    color: "white",
    textAlign: "right",
  },
};

/** A planeswalker's art runs down behind its abilities. */
const walkerArt = { x: 249, y: 480, width: 2768, height: 3500 };

/** A planeswalker's boxes, with its bars where the printed Kaito Shizuki has them. */
export const walkerBoxes: CardBoxes = {
  art: walkerArt,
  mana: { x: 386, y: 356, width: 2528, height: 177, fontSize: 55 },
  title: {
    x: 390,
    y: 365,
    width: 2276,
    height: 172,
    fontSize: 119.5,
    color: "white",
  },
  type: {
    x: 392,
    y: 2504,
    width: 2511,
    height: 144,
    fontSize: 101,
    color: "white",
  },
  setSymbol: { x: 2612, y: 2484, width: 300, height: 173 },
  abilities: {
    x: 496,
    y: 2745,
    width: 2406,
    height: 1150,
    fontSize: 106.25,
    color: "white",
  },
  startingLoyalty: {
    x: 2528,
    y: 3814,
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
  abilities: {
    x: 496,
    y: 2745,
    width: 2406,
    height: 1150,
    fontSize: 112.5,
    color: "white",
  },
};

/** Four abilities have a taller box, its type bar 280 px higher. */
export const tallBoxes: CardBoxes = {
  art: walkerArt,
  mana: { x: 386, y: 356, width: 2528, height: 177, fontSize: 55 },
  title: {
    x: 390,
    y: 365,
    width: 2276,
    height: 172,
    fontSize: 119.5,
    color: "white",
  },
  type: {
    x: 392,
    y: 2224,
    width: 2511,
    height: 144,
    fontSize: 101,
    color: "white",
  },
  setSymbol: { x: 2612, y: 2204, width: 300, height: 173 },
  abilities: {
    x: 496,
    y: 2465,
    width: 2406,
    height: 1430,
    fontSize: 84.375,
    color: "white",
  },
  startingLoyalty: {
    x: 2528,
    y: 3814,
    width: 460,
    height: 293,
    fontSize: 150,
    color: "white",
  },
  collectorInfo: boxes.collectorInfo,
};
