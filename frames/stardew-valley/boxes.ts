import { type CardBoxes } from "@cardanvil/frame-kit";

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

/** Dark brown, the frame's bottom band: reads on the tan fills. */
const ink = "#4e1c01";

export const boxes = {
  /** Full art: the frame's boxes sit over it. */
  art: { x: 0, y: 0, width: 2187, height: 2975 },

  /**
   * Right-aligned across the title bar, so a long cost grows left and the
   * title shrinks to clear it. Symbols are drawn as tall as the box.
   */
  mana: { x: 262, y: 262, width: 1665, height: 88, fontSize: 40 },
  title: {
    x: 262,
    y: 251,
    width: 1665,
    height: 110,
    fontSize: 76,
    color: ink,
  },

  type: {
    x: 262,
    y: 1684,
    width: 1520,
    height: 121,
    fontSize: 70,
    color: ink,
  },
  /** The cell right of the type line's divider. */
  setSymbol: { x: 1830, y: 1695, width: 96, height: 99 },

  rules: {
    x: 272,
    y: 1895,
    width: 1640,
    height: 630,
    fontSize: 76,
    color: ink,
  },

  /** Only drawn on cards that have power and toughness. */
  pt: {
    x: 1630,
    y: 2527,
    width: 264,
    height: 88,
    fontSize: 64,
    color: ink,
  },
  /** Where the P/T plate was cut from the sheet (see report.json). */
  ptImage: { x: 1586, y: 2483 },

  /** On the tab under the title, drawn only for nicknamed cards. */
  nicknameTitle: {
    x: 318,
    y: 418,
    width: 404,
    height: 60,
    fontSize: 40,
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

/** How far the short variants move the type line and rules box down. */
function lowered(by: number): CardBoxes {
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

/** The PSD's `S Frame`: type line and rules box 285 px lower. */
export const shortBoxes = lowered(285);

/** The PSD's `XS Frame`: 395 px lower, and no divider before the set symbol. */
export const extraShortBoxes = lowered(395);
