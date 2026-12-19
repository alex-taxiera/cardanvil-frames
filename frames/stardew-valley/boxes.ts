import { type CardBoxes, omit } from "@cardanvil/frame-kit";

/**
 * Where everything sits on the card.
 *
 * Absolute pixels on this frame's own 2187 x 2975 canvas: the full printed
 * sheet *including bleed*, 69.09 x 93.98 mm, at about 804 DPI rather than the
 * usual 1200 (the PSD was drawn at that size, and the pixel art is kept 1:1).
 * The 63 x 88 mm card face inside it runs from about (96, 95) to (2091, 2880),
 * so `y: 0` is in the bleed.
 *
 * The art is drawn in 11 px pixels. Text boxes sit inside the tan fills,
 * measured from the frame's PNGs.
 *
 * `fontSize` is in points, not pixels; the renderer converts.
 */

/** Near-black with a little brown, as the printed cards' text measures. */
const ink = "#160800";

/** The game's own text shadow, a warm orange under its dark text. */
const shadowColor = "#dd9454";

/** RRDome's "Stardew Valley", shipped by the frame (see `index.ts`). */
const fontFamily = "Stardew Valley";

/*
 * The font is drawn on a grid of 16 to the em, so at 12n pt each of its pixels
 * is n canvas px square: 84 is 7 px, 60 is 5. Sizes are kept to multiples of
 * 12, which keeps its edges on the canvas's pixels unless the renderer shrinks
 * the text to fit.
 *
 * The font leaves one of its pixels after each letter, which the shadow, a
 * pixel to the left, fills. The shadowed boxes add one more (`letterSpacing`,
 * at the box's size and shrinking with the text), so a pixel stays clear
 * between letters as on the printed cards.
 */

/*
 * Box fields of frame-kit contract 1.16, which the published 0.10.0 does not
 * type yet: spread in, as a literal's own unknown keys fail its type check.
 * Inline them once this repository takes the kit that has them.
 */

/** Flavor in the frame's font too, slanted like reminder text, as it has no
 * italic. */
const flavorInFont = { flavorFontFamily: fontFamily };

/** The mana box's height, a symbol's em. */
const manaHeight = 128;

/**
 * The coin's dark edge, as the mana cost's symbol shadow: the disc again, two
 * of its pixels (19 to the em) straight down. Rules text shadows the coin as
 * it does the letters instead.
 */
const coinEdge = {
  shadowColor: "#85381a",
  shadowOffsetX: 0,
  shadowOffsetY: (2 * manaHeight) / 19,
};

/**
 * The printed cards' text shadow: the text again in orange, one of the font's
 * pixels left and one down, `px` canvas px at the box's size, and a block, so
 * it fills the step between the two and hugs the letter. On by `textShadow`
 * rather than `shadow`, so the rules text gets it too, and so an app that
 * cannot color it draws none rather than a black one.
 */
function shadowed(px: number) {
  return {
    textShadow: true,
    shadowColor,
    shadowStyle: "block" as const,
    shadowOffsetX: -px,
    shadowOffsetY: px,
  };
}

export const boxes = {
  /** Full art: the frame's boxes sit over it. */
  art: { x: 0, y: 0, width: 2187, height: 2975 },

  /**
   * Right-aligned across the title bar, so a long cost grows left and the
   * title shrinks to clear it. Its right edge keeps the PSD's 15 px inside
   * the tan, the bar's gap on the left.
   *
   * A symbol's em is the box's height, and the coins are drawn 19 pixels to
   * the em, so at 128 a coin's 15 pixel disc is 101 px across, as on the
   * printed cards, centered on the title bar. Its shadow is the coin's edge.
   */
  mana: {
    x: 262,
    y: 242,
    width: 1660,
    height: manaHeight,
    fontSize: 40,
    ...coinEdge,
  },
  title: {
    x: 262,
    y: 251,
    width: 1665,
    height: 110,
    fontSize: 84, // 7 px pixels
    fontFamily,
    color: ink,
    ...shadowed(7),
    letterSpacing: 7, // a font pixel
  },

  type: {
    x: 262,
    y: 1684,
    width: 1520,
    height: 121,
    fontSize: 84, // 7 px pixels
    fontFamily,
    color: ink,
    ...shadowed(7),
    letterSpacing: 7, // a font pixel
  },
  /** The cell right of the type line's divider. */
  setSymbol: { x: 1830, y: 1695, width: 96, height: 99 },

  rules: {
    x: 272,
    y: 1895,
    width: 1640,
    height: 630,
    fontSize: 84, // 7 px pixels, as the title; long text shrinks from here
    fontFamily,
    ...flavorInFont,
    color: ink,
    ...shadowed(7),
    letterSpacing: 7, // a font pixel
  },

  /**
   * Only drawn on cards that have power and toughness. The whole plate, as
   * `ptImage` places it, not only its tan: rules text wraps around this box,
   * and the plate's border reaches 42 px up into the rules box. The tan is
   * centered in the plate, so the numbers are centered on it as before.
   */
  pt: {
    x: 1586,
    y: 2483,
    width: 352,
    height: 176,
    fontSize: 84, // 7 px pixels
    fontFamily,
    color: ink,
    ...shadowed(7),
    letterSpacing: 7, // a font pixel
  },
  /** Where the P/T plate was cut from the sheet (see report.json). */
  ptImage: { x: 1586, y: 2483 },

  /**
   * The true name on the tab under the title, drawn only for nicknamed cards.
   * The tab is fitted to the name (`fitToName` in `index.ts`), starting a
   * tab's end and an art pixel left of it, and can grow as far as the title
   * bar; the name shrinks past that.
   */
  nicknameTitle: {
    x: 330,
    y: 408,
    width: 1530,
    height: 60,
    fontSize: 48, // 4 px pixels
    fontFamily,
    color: ink,
    textAlign: "left",
  },

  /** The artist line and set information, on the brown band at the bottom. */
  collectorInfo: {
    x: 262,
    y: 2700,
    width: 1660,
    height: 130,
    fontSize: 36,
    color: "white",
  },
} satisfies CardBoxes;

/** How far the shorter variants move the type line and rules box down. */
function lowered(by: number): typeof boxes {
  return {
    ...boxes,
    type: { ...boxes.type, y: boxes.type.y + by },
    setSymbol: { ...boxes.setSymbol, y: boxes.setSymbol.y + by },
    rules: {
      ...boxes.rules,
      y: boxes.rules.y + by,
      height: boxes.rules.height - by,
    },
  };
}

/**
 * The Welcoming Committee's height, which the PSD does not draw (see
 * `build-sheets.ts`): type line and rules box 110 px lower.
 */
export const mediumBoxes = lowered(110);

/** The PSD's `S Frame`: type line and rules box 285 px lower. */
export const shortBoxes = lowered(285);

/**
 * The PSD's `XS Frame`: 395 px lower. Its sheet has no divider before the set
 * symbol, so the layout draws one (`setDivider` in `index.ts`).
 */
export const extraShortBoxes = lowered(395);

/**
 * The textless sheets' type line is the title bar again, at `barTop` (see
 * `build-sheets.ts`, which these numbers are kept in step with): the type set
 * where the title is set in its bar, and the set symbol centered on its tan.
 * There is no rules box.
 */
function textlessAt(barTop: number) {
  const typeY = barTop + (boxes.title.y - 196); // the bar's tan
  return {
    ...omit(boxes, ["rules"]),
    type: { ...boxes.type, y: typeY, height: boxes.title.height },
    setSymbol: {
      ...boxes.setSymbol,
      y: typeY + (boxes.title.height - boxes.setSymbol.height) / 2,
    },
  } satisfies CardBoxes;
}

/** Textless: the type line where the rules box ended. */
export const textlessBoxes = textlessAt(2384);

/**
 * Textless with power and toughness: the type line 110 px higher, and under
 * it a tab like the true name's, where `ptImage` puts the P/T plate on the
 * other sheets and as wide (see `build-sheets.ts`). The tab's top is open and
 * below its tan, 88 px as the plate's is, are three art pixels of border, so
 * the P/T is centered on the tan. The tab ends where the type line does
 * without power and toughness.
 */
export const textlessCreatureBoxes = {
  ...textlessAt(2274),
  pt: { ...boxes.pt, height: 88 },
} satisfies CardBoxes;
