import {
  type CardBoxes,
  type Frame,
  type LayoutConfig,
} from "@cardanvil/frame-kit";

import * as base from "./base";
import {
  boxes,
  extraShortBoxes,
  mediumBoxes,
  shortBoxes,
  textlessBoxes,
  textlessCreatureBoxes,
} from "./boxes";
import divider from "./divider/divider.png";
import * as extraShort from "./extra-short";
import stardewValleyFont from "./font/stardew-valley.otf";
import stardewValleyMana from "./mana/stardew-valley-mana.ttf";
import * as medium from "./medium";
import * as nickname from "./nickname";
import preview from "./preview.jpeg";
import * as pt from "./pt";
import * as short from "./short";
import * as textlessSheet from "./textless";
import * as textlessCreatureSheet from "./textless/creature";

/**
 * A pixel-art frame from the SDV half of "TMNT & SDV Pixel.psd", converted
 * with `frame-kit psd` from `psd-recipe.json`.
 *
 * The PSD divides the mana cost from the title with a bar at a fixed place,
 * which holds one symbol. The frame draws that bar beside the cost instead
 * (`manaSlot`), so it moves left as the cost widens and the cost runs
 * right-aligned along the title bar. A card with no cost has no bar.
 *
 * The type line has the same bar in place of the em dash between its types
 * and subtypes (`typeLineDash`), as the game's cards do.
 *
 * The art is one colour scheme for every card, so each barrel maps every
 * colour to the same image. It is full art: the title bar, type line, rules
 * box and bottom band sit over the card's art, and the rules box is 70% opaque.
 *
 * The PSD is 2187 x 2975, the usual sheet at about 804 DPI, and the frame
 * declares that canvas rather than resampling the pixel art.
 *
 * Its four rules-box heights, as the Secret Lair prints them, are the
 * `frameVariant` setting: `normal` is the PSD's `R Frame` (Rites of
 * Flourishing), `short` its `S Frame` (Sol Ring) and `extra-short` its
 * `XS Frame` (the Food token). The PSD has no `medium` (The Welcoming
 * Committee): `build-sheets.ts` builds that sheet from the `R Frame`'s, so
 * re-exporting the PSD does not update it.
 *
 * The same setting offers `textless`, which has no rules box and the title
 * bar as its type line. The PSD has no textless sheets either, so
 * `build-sheets.ts` builds them too.
 *
 * A token is the same card with its title centered, as it has no cost.
 *
 * Text is set in "Stardew Valley" by RRDome
 * (https://fontstruct.com/fontstructions/show/1254619), shipped unmodified with
 * the designer's written permission. Its own licence (`font/license.txt`)
 * forbids redistribution, so that permission is what lets it ship; it covers
 * ASCII only, so curly quotes, and a type line's dash where the bar is not
 * drawn, fall back to Card Anvil's fonts.
 *
 * Mana symbols are pixel coins from the frame's own font, built from the art
 * in `mana/build.ts` (see `manaSymbols` below).
 */

/**
 * The PSD's `Mana DIVIDER`, one white strip painted twice: the dark bar 15 px
 * left of the cost, spanning the title bar's inner border, and its light
 * bevel beside it, the tan's height.
 */
const manaDivider = [
  {
    src: divider,
    x: -15,
    y: 240,
    width: 11,
    height: 132,
    color: "#9e4123",
    manaSlot: true,
  },
  {
    src: divider,
    x: -26,
    y: 251,
    width: 11,
    height: 110,
    color: "#dc7f45",
    manaSlot: true,
  },
] as const;

/**
 * The PSD's `Set DIVIDER` in place of the type line's dash, the same strip
 * painted twice: the light bevel the tan's height, and the dark bar beside it
 * spanning the type bar's inner border. `y` is from the type box's top, so
 * it fits each rules-box height.
 */
const typeLineDash = {
  images: [
    { src: divider, x: 0, y: -11, width: 11, height: 143, color: "#dc7f45" },
    { src: divider, x: 11, y: -22, width: 11, height: 165, color: "#9e4123" },
  ],
} as const;

/**
 * The PSD's `Set DIVIDER` before the set symbol's cell, painted as the type
 * line's dash is, with its light bevel at `x: 1796`. The other sheets have it
 * painted in; the PSD's `XS Frame` leaves it out, though the printed Food token
 * has it, so the extra-short height draws it here.
 */
function setDivider(heightBoxes: typeof boxes) {
  return typeLineDash.images.map((image) => ({
    ...image,
    x: 1796 + image.x,
    y: heightBoxes.type.y + image.y,
  }));
}

/** The coins' colors: a face per mana color, and an icon for all. The edge is
 * the mana cost's shadow (`mana` in `boxes.ts`). */
const coin = {
  W: "#f4ecbe",
  U: "#9bcfe1",
  B: "#a99aa8",
  R: "#e57f4c",
  G: "#209c67",
  C: "#e9ddd3",
  icon: "#16140c",
} as const;

/**
 * A coin: its face in `face`, and `icon` (a glyph) over it. The face takes the
 * shadow: the dark edge in a mana cost, and in rules text the letters' orange
 * block.
 */
function coinSymbol(face: string, icon: string) {
  return [
    { text: "o", color: face },
    { text: icon, color: coin.icon },
  ];
}

/**
 * The symbols `mana/stardew-valley-mana.ttf` draws, as `mana/build.ts` types
 * them: the five colors and colorless, tap and untap, X, Y and Z, and the
 * numbers 0 to 20 (10 to 20 as the letters A to K). Any other symbol is Card
 * Anvil's own.
 */
const manaSymbols = {
  // Card Anvil's own symbols as usual. Named, too, because the published
  // frame-kit does not type `font` yet (contract 1.16), and an object with
  // only fields its type does not know fails the check.
  style: "filled" as const,
  font: {
    family: "Stardew Valley Mana",
    symbols: {
      "{W}": coinSymbol(coin.W, "w"),
      "{U}": coinSymbol(coin.U, "u"),
      "{B}": coinSymbol(coin.B, "b"),
      "{R}": coinSymbol(coin.R, "r"),
      "{G}": coinSymbol(coin.G, "g"),
      "{C}": coinSymbol(coin.C, "c"),
      "{T}": coinSymbol(coin.C, "t"),
      "{Q}": coinSymbol(coin.C, "q"),
      "{X}": coinSymbol(coin.C, "x"),
      "{Y}": coinSymbol(coin.C, "y"),
      "{Z}": coinSymbol(coin.C, "z"),
      ...Object.fromEntries(
        Array.from({ length: 21 }, (_, n) => [
          `{${String(n)}}`,
          coinSymbol(coin.C, n < 10 ? String(n) : String.fromCharCode(55 + n)),
        ]),
      ),
    },
  },
};

const shared = {
  frameAssets: { base, pt, nickname },
  // The tab hugs the true name: its 44 px ends as drawn, and the middle,
  // the same in every column, stretched to span the name an art pixel clear.
  // It sits an art pixel higher than the PSD puts it, over the title bar's
  // dark bottom edge, so it opens out of the bar as on the printed cards.
  nicknameConfig: {
    x: 275,
    y: 405,
    fitToName: { left: 44, right: 44, padding: 11 },
  },
  tintedImages: manaDivider,
  typeLineDash,
  manaSymbols,
};

/**
 * How far right of the bar's middle a token's title box centers, so the name
 * and its shadow center on the bar as on the printed Food token: each letter
 * ends in 14 px of space (the font's empty pixel and `letterSpacing`) but has
 * only 7 px of shadow before it, so centering the text alone sets it an art
 * pixel left.
 */
const tokenTitleNudge = 11;

/** A box set with a title, as every one here has. */
type TitledBoxes = CardBoxes & { title: NonNullable<CardBoxes["title"]> };

function centeredTitle(set: TitledBoxes): TitledBoxes {
  return {
    ...set,
    title: {
      ...set.title,
      x: set.title.x + 2 * tokenTitleNudge,
      width: set.title.width - 2 * tokenTitleNudge,
      textAlign: "center",
    },
  };
}

/**
 * A layout for a card, and the same for a token, which centers the title
 * across the whole bar.
 */
function withToken(
  card: LayoutConfig & { boxes: TitledBoxes; creatureBoxes?: TitledBoxes },
) {
  const token: LayoutConfig = {
    ...card,
    boxes: centeredTitle(card.boxes),
    ...(card.creatureBoxes && {
      creatureBoxes: centeredTitle(card.creatureBoxes),
    }),
  };
  return { normal: card, token };
}

/**
 * A rules-box height's layouts, from its sheet and boxes. `drawsSetDivider`
 * for a sheet without one.
 */
function rulesBoxHeight(
  sheet: typeof base,
  heightBoxes: typeof boxes,
  { drawsSetDivider = false } = {},
) {
  return withToken({
    ...shared,
    boxes: heightBoxes,
    frameAssets: { ...shared.frameAssets, base: sheet },
    tintedImages: drawsSetDivider
      ? [...manaDivider, ...setDivider(heightBoxes)]
      : manaDivider,
  });
}

/**
 * The type line's dash on the textless sheets, whose type line is the title
 * bar: painted as the cost's divider is (`manaDivider`), the light strip the
 * tan's height and the dark one from the bevel above to the bevel below.
 */
const titleBarDash = {
  images: [
    { src: divider, x: 0, y: 0, width: 11, height: 110, color: "#dc7f45" },
    { src: divider, x: 11, y: -11, width: 11, height: 132, color: "#9e4123" },
  ],
} as const;

/**
 * No rules box, and the title bar as the type line (see `build-sheets.ts`).
 * A card with power and toughness takes the creature sheet, the P/T plate
 * painted in under a higher type line, and `creatureBoxes`; the app then
 * leaves out the plate it would draw from `frameAssets.pt`.
 */
const textless = withToken({
  ...shared,
  boxes: textlessBoxes,
  creatureBoxes: textlessCreatureBoxes,
  frameAssets: {
    ...shared.frameAssets,
    base: textlessSheet,
    creature: textlessCreatureSheet,
  },
  typeLineDash: titleBarDash,
});

export const stardewValleyFrame = {
  name: "Stardew Valley",
  description:
    'The Stardew Valley Secret lair showcase frame. Font: "Stardew Valley" by RRDome.',
  previewImage: preview,
  tags: ["Showcase", "Stardew Valley"],
  fonts: [
    {
      family: "Stardew Valley",
      src: stardewValleyFont,
      postScriptName: "StardewValley",
    },
    { family: "Stardew Valley Mana", src: stardewValleyMana },
  ],
  config: {
    canvas: { width: 2187, height: 2975 },
    layouts: rulesBoxHeight(base, boxes),
    alternateLayouts: {
      medium: rulesBoxHeight(medium, mediumBoxes),
      short: rulesBoxHeight(short, shortBoxes),
      "extra-short": rulesBoxHeight(extraShort, extraShortBoxes, {
        drawsSetDivider: true,
      }),
      textless,
    },
  },
  templateSettings: {
    frameVariant: {
      type: "select",
      label: "Rules Box Height",
      defaultValue: "normal",
      options: ["normal", "medium", "short", "extra-short", "textless"],
    },
  },
} as const satisfies Frame;
