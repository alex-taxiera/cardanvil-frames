import { type CardBoxes } from "@cardanvil/frame-kit";

/**
 * Where everything sits on the card.
 *
 * Absolute pixels on the 3264 x 4440 canvas — the full printed sheet *including
 * bleed*, 2.72 x 3.7 in at 1200 DPI, so `y: 0` is in the bleed. The source PSD
 * is that same sheet, so its coordinates carry over 1:1.
 *
 * Starting values came from the PSD's reference and text layers (see
 * tools/psd-import, `boxes.draft.ts`): each text box is centred on the ink of
 * the PSD's sample text, and font sizes are the PSD's effective type size in
 * px x 0.75. `fontSize` is in points; the renderer converts.
 */
export const boxes: CardBoxes = {
  /** `Art Frame` in the PSD. The frame art is transparent inside it. */
  art: { x: 374, y: 599, width: 2516, height: 1867 },

  /** Right-aligned; its right edge is the PSD's `Mana Cost` layer's. */
  mana: { x: 370, y: 376, width: 2527, height: 177, fontSize: 55 },
  /** BelerenProxy Bold 156 px in the PSD. */
  title: { x: 396, y: 379, width: 2300, height: 172, fontSize: 117 },
  /** BelerenProxy Bold 132 px in the PSD. */
  type: { x: 404, y: 2543, width: 2240, height: 144, fontSize: 99 },

  /** `Expansion Reference`: the symbol is fitted to its height, right-aligned. */
  setSymbol: { x: 2559, y: 2540, width: 300, height: 172 },

  /** `Textbox Reference`, a little inset. PlantinMTPro 150 px in the PSD. */
  rules: { x: 420, y: 2795, width: 2430, height: 1225, fontSize: 112 },

  /** Centred on the PSD's `Power / Toughness` ink, which is centred on the plate. */
  pt: { x: 2497, y: 3911, width: 450, height: 230, fontSize: 112 },

  /** The PSD's `Legal` group: white, in the black border under the frame. */
  collectorInfo: {
    x: 305,
    y: 4105,
    width: 2000,
    height: 150,
    fontSize: 50,
    color: "white",
  },
};

/**
 * Transform faces: the DFC mark sits in the title bar's left end, so the name
 * starts where the PSD's `Card Name Shift` layer does.
 */
export const transformBoxes: CardBoxes = {
  ...boxes,
  title: { x: 627, y: 379, width: 2070, height: 172, fontSize: 117 },
};

/** Back faces carry the same mark, and the PSD keeps the text black. */
export const transformBackBoxes: CardBoxes = transformBoxes;
