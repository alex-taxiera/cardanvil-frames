import { type CardBoxes } from "@cardanvil/frame-kit";

/**
 * Where everything sits on the card.
 *
 * Absolute pixels on the 3264 x 4440 canvas — the full printed sheet *including
 * bleed*, 2.72 x 3.7 in at 1200 DPI, so `y: 0` is in the bleed. The source PSD
 * is that same sheet, so its coordinates carry over 1:1.
 *
 * Starting values came from the PSD's reference and text layers (see
 * `frame-kit psd assets`, `boxes.draft.ts`): each text box is centred on the ink of
 * the PSD's sample text, and font sizes are the PSD's effective type size in
 * px x 0.75. Positions were then matched to Proxyshop renders of the same
 * cards, measured on the ink. `fontSize` is in points; the renderer converts.
 */
export const boxes: CardBoxes = {
  /** `Art Frame` in the PSD. The frame art is transparent inside it. */
  art: { x: 374, y: 599, width: 2516, height: 1867 },

  /** Right-aligned; its right edge is the PSD's `Mana Cost` layer's. */
  mana: { x: 370, y: 362, width: 2531, height: 177, fontSize: 55 },
  /** BelerenProxy Bold 156 px in the PSD. */
  title: { x: 389, y: 378, width: 2300, height: 172, fontSize: 117 },
  /**
   * BelerenProxy Bold 132 px in the PSD. Runs to the set symbol's right edge:
   * Card Anvil fits a long line to wherever the symbol starts, then cuts off
   * whatever is past this box, so a narrow symbol needs the room.
   */
  type: { x: 400, y: 2559, width: 2459, height: 144, fontSize: 99 },

  /** `Expansion Reference`: the symbol is fitted to its height, right-aligned. */
  setSymbol: { x: 2559, y: 2540, width: 300, height: 172 },

  /**
   * `Textbox Reference`, a little inset. PlantinMTPro 150 px in the PSD. The
   * text is centred in it, as Proxyshop centres it.
   */
  rules: { x: 428, y: 2795, width: 2422, height: 1225, fontSize: 112 },

  /**
   * Covers the plate (612 x 355 at `ptImage`), wings and all, because Card
   * Anvil wraps the rules text around this box rather than around the plate
   * image. The text is centred in the box, so the box's centre, 2722, 4028, is
   * where Proxyshop's P/T ink is centred; that is why it runs past the plate's
   * right and bottom edges, into the border, where nothing wraps against it.
   *
   * Black, said outright: every plate here is light, the vehicle's included
   * (it is the artifact plate), and Card Anvil otherwise draws a vehicle's P/T
   * white, for M15's dark vehicle plate.
   */
  pt: {
    x: 2415,
    y: 3835,
    width: 614,
    height: 386,
    fontSize: 112,
    color: "black",
  },

  /** The PSD's `Legal` group: white, in the black border under the frame. */
  collectorInfo: {
    x: 297,
    y: 4109,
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
    x: 2027,
    y: 4192,
    width: 1000,
    height: 70,
    fontSize: 50,
    color: "white",
    textAlign: "right",
  },
};

/**
 * Transform faces: the DFC mark sits in the title bar's left end, so the name
 * starts where the PSD's `Card Name Shift` layer does.
 */
export const transformBoxes: CardBoxes = {
  ...boxes,
  title: { x: 620, y: 378, width: 2077, height: 172, fontSize: 117 },
};

/** Back faces carry the same mark, and the PSD keeps the text black. */
export const transformBackBoxes: CardBoxes = transformBoxes;
