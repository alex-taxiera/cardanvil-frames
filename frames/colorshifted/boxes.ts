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
 * converts.
 */
export const boxes: CardBoxes = {
  /**
   * The Gold sheet's window, the widest of the colours': each colour's window
   * is a few pixels smaller, and the frame art covers the difference.
   */
  art: { x: 348, y: 563, width: 2560, height: 1896 },

  /** Right-aligned; its right edge is the PSD's `Mana Cost` layer's. */
  mana: { x: 380, y: 330, width: 2532, height: 177, fontSize: 55 },
  /** BelerenProxy Bold in the PSD, white with a hard black drop shadow. */
  title: {
    x: 367,
    y: 339,
    width: 2213,
    height: 172,
    fontSize: 117,
    color: "white",
    shadow: true,
  },
  /**
   * BelerenProxy Bold in the PSD. Runs to the set symbol's right edge:
   * Card Anvil fits a long line to wherever the symbol starts, then cuts off
   * whatever is past this box, so a narrow symbol needs the room.
   */
  type: {
    x: 385,
    y: 2532,
    width: 2505,
    height: 144,
    fontSize: 99,
    color: "white",
    shadow: true,
  },

  /** `Expansion Reference`: the symbol is fitted to its height, right-aligned. */
  setSymbol: { x: 2590, y: 2516, width: 300, height: 174 },

  /** `Textbox Reference`, a little inset. PlantinMTPro in the PSD. */
  rules: { x: 392, y: 2790, width: 2472, height: 1110, fontSize: 112 },

  /**
   * Covers the plate, because Card Anvil wraps the rules text around this box
   * rather than around the plate image. Its centre is where Proxyshop centres
   * the P/T ink.
   */
  pt: {
    x: 2426,
    y: 3883,
    width: 560,
    height: 270,
    fontSize: 119,
    color: "white",
    shadow: true,
  },

  /**
   * A nicknamed card's real name, in the borrowed M15 banner: Etched's box,
   * at the same offset from the banner (31 px below its top).
   */
  nicknameTitle: {
    x: 580,
    y: 568,
    width: 2106,
    height: 140,
    fontSize: 70,
    color: "white",
  },

  /**
   * Proxyshop's colorshifted collector line: the long paintbrush, then the
   * artist in Matrix Bold, and nothing else. It sits on the frame's bottom
   * strip, not the border, so it ignores the border settings. It is black,
   * and white wherever the strip's left end is black, which is Proxyshop's
   * rule: pinlines that start with black, on fewer than three colours. That
   * is mono black, BR and BG pairs and hybrids, and black artifacts and lands.
   *
   * Placed to match the PSD's `Legal` ink: the brush at x 326, y 4034-4081,
   * and the artist's capitals at x 563, y 4017-4082. Manadings' `ýþ` is
   * Proxyglyph's brush, drawn here at the PSD's 102.5 px (78 pt x 0.985);
   * `yOffset` lines its centre up with the artist's as the PSD has it.
   *
   * Proxyshop prints no creator name; Card Anvil's goes on a second line, a
   * size smaller, starting under the artist's name. Lines are 1.5 x fontSize
   * apart, which keeps it on the strip, above the border.
   */
  collectorInfo: {
    x: 326,
    y: 3989,
    width: 2050,
    height: 234,
    fontSize: 78,
    color: "black",
    overrides: [{ when: { pinlines: { 0: "b" } }, style: { color: "white" } }],
    lines: [
      {
        elements: [
          {
            type: "artistSymbol",
            useManaFont: true,
            manaSymbol: "ýþ",
            fontSizeMultiplier: 0.985,
            yOffset: -5,
            spacingAfter: 12,
          },
          { type: "artist", letterSpacing: 0 },
        ],
        fontFamily: "Matrix",
      },
      {
        elements: [{ type: "creatorName", minXFromElement: "artist" }],
        fontFamily: "Matrix",
        fontSizeMultiplier: 0.8,
      },
    ],
  },
};
