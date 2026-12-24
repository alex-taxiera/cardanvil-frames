import { type Frame, type LayoutConfig } from "@cardanvil/frame-kit";

import { boxes } from "./boxes";
import preview from "./preview.jpeg";
import * as base from "./regular/base";
import * as land from "./regular/land";
import * as masks from "./regular/masks";
import * as pt from "./regular/pt";

/**
 * Battle for Zendikar's Expedition frame, converted from WarpDandy's Proxyshop
 * template (`zneExpedition.psd`) with `frame-kit psd`, from `psd-recipe.json`.
 *
 * Every colour shares the hedron border, the grey bars and a translucent white
 * text box, as Proxyshop draws them; only the pinlines change colour. The PSD's
 * two-colour layers are its colours' own halves, so `pinlines` and `rules`
 * between them cover the whole frame and there is no `titleAndType` mask. Card
 * Anvil does the blending, through its shared `rightHalf`; the frame ships no
 * two-colour art and no `rightHalf` of its own.
 *
 * The PSD leaves out the black line a printed card has between its pinlines and
 * the art, and the text box's bevel; `build-print.ts` adds both, and matches the
 * box's grey and the stone's colour to print.
 *
 * The type bar is at the bottom, under the text box, and the art runs behind the
 * box. Vehicles use the Artifact sheet, with a P/T plate of their own. The PSD has
 * no legendary crown: Proxyshop draws legendary cards as any other, and so does
 * this frame.
 */

const regular: LayoutConfig = {
  boxes: { ...boxes, ptImage: { x: 2441, y: 3839 } },
  frameAssets: { base, land, pt },
  masks,
};

/** The layouts a card uses. A token has no cost, so its title centers across the bar. */
function withToken(card: LayoutConfig) {
  return {
    normal: card,
    token: {
      ...card,
      boxes: {
        ...card.boxes,
        title: { ...card.boxes.title, width: 2512, textAlign: "center" },
      },
    },
  } satisfies Record<string, LayoutConfig>;
}

export const battleForZendikarExpeditionFrame = {
  name: "Battle for Zendikar Expedition",
  description:
    "Battle for Zendikar's Expedition frame, converted from WarpDandy's Proxyshop template.",
  previewImage: preview,
  tags: ["Showcase", "Battle for Zendikar", "Expedition"],
  config: {
    layouts: withToken(regular),
  },
} as const satisfies Frame;
