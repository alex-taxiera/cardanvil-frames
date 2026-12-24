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
 * layers with Crimson Fang's and Double Feature's, so each box started from
 * the offset from the PSD's ink that Crimson Fang's tuned box has; positions
 * were then matched to Proxyshop renders of the same cards, measured on the
 * ink. Font sizes are the PSD's effective type size in px x 0.75. `fontSize`
 * is in points; the renderer converts.
 *
 * The bars, the text box and the P/T plates are all pale, so the card's text is
 * black; only the collector line, in the black border, is white.
 */
export const boxes: CardBoxes = {
  /** The PSD's `Art Frame`, which tucks a few pixels under the window's edge. */
  art: { x: 365, y: 588, width: 2535, height: 1875 },

  /** Right-aligned; its right edge is the PSD's `Mana Cost` layer's. */
  mana: { x: 376, y: 354, width: 2532, height: 177, fontSize: 55 },
  /** BelerenProxy Bold 156 px in the PSD. */
  title: { x: 386, y: 374, width: 2300, height: 172, fontSize: 117 },
  /**
   * BelerenProxy Bold 132 px in the PSD. Runs to the set symbol's right edge:
   * Card Anvil fits a long line to wherever the symbol starts, then cuts off
   * whatever is past this box, so a narrow symbol needs the room.
   */
  type: { x: 373, y: 2534, width: 2525, height: 144, fontSize: 99 },

  /** `Expansion Reference`: the symbol is fitted to its height, right-aligned. */
  setSymbol: { x: 2598, y: 2524, width: 300, height: 172 },

  /**
   * `Textbox Reference`, from the PSD's rules ink at its left, inset as much
   * at its right. PlantinMTPro 150 px in the PSD.
   */
  rules: { x: 453, y: 2781, width: 2359, height: 1146, fontSize: 112 },

  /**
   * Covers the plate, because Card Anvil wraps the rules text around this box
   * rather than around the plate image: from its art's left wing (x 2342) and
   * top edge (y 3842). The text is centred in the box, so its centre, 2686,
   * 3988.5, is where Proxyshop centres the P/T ink; that is why it runs a little
   * past the plate's right edge, over the border.
   */
  pt: { x: 2342, y: 3842, width: 688, height: 293, fontSize: 102 },

  /** The PSD's `Legal` group: white, in the black border under the frame. */
  collectorInfo: {
    x: 326,
    y: 4039,
    width: 2000,
    height: 150,
    fontSize: 50,
    color: "white",
  },

  /**
   * A nicknamed card's real name, under the P/T plate (whose solid art ends at
   * y 4133). Right-aligned to the plate's right edge so a long name runs left,
   * into the border, rather than off the card.
   */
  nicknameTitle: {
    x: 1998,
    y: 4150,
    width: 1000,
    height: 70,
    fontSize: 50,
    color: "white",
    textAlign: "right",
  },
};
