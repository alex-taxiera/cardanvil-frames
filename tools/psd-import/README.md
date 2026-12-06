# PSD import

Turns a layered Photoshop template, such as a Proxyshop `.psd`, into frame assets. A **recipe** maps
the PSD's layers to Card Anvil's asset families. The process has two steps:

1. **`pnpm psd:export`** drives Photoshop. It exports each combination of layers the recipe lists as a
   full-canvas PNG.
2. **`pnpm psd:post`** uses sharp to turn those PNGs into frame assets: copies, crops, masks and the
   two-colour blend. It checks the results and drafts the text boxes.

Photoshop does the compositing because nothing else gets adjustment layers, blend modes, clipping and
group masks exactly right. Everything else runs in Node.

## Prerequisites

- **Windows with Photoshop installed.** The exporter talks to it over COM (`Photoshop.Application`).
  Photoshop opens if it is not already running.
- **The template's fonts installed in Windows.** Any text layer you export, such as Proxyshop's DFC
  icons in the `mana` font, renders in whatever font Photoshop substitutes otherwise. Missing-font
  dialogs are suppressed, so a missing font fails silently: check the output.
- **A PSD sized to the canvas** (3264 × 4440 at 1200 DPI, the full sheet including bleed). Proxyshop's
  1200 DPI templates already are. Anything else would need scaling, which these tools do not do.

## Workflow

```sh
# 1. Look at the layer tree before writing the recipe
pnpm psd:export tools/psd-import/recipes/<frame>.json --psd <file.psd> --dump-only
#    -> .psd-export/<frame>/layers.json (bounds, blend modes, text font/size/colour)

# 2. Export every render the recipe lists (several seconds each; progress in export.log)
pnpm psd:export tools/psd-import/recipes/<frame>.json --psd <file.psd> --dump
#    --only <prefix> re-exports just the renders whose names start with the prefix

# 3. Build the assets into frames/<frame>/ and check them
pnpm psd:post tools/psd-import/recipes/<frame>.json
#    -> report.json (placements, mask coverage, blend RMS, file sizes) and boxes.draft.ts
```

Raw output lives in `.psd-export/`, which is git-ignored, and so is the PSD itself. The PSD path is
always a flag. Commit the recipe and the finished assets.

## Recipes

`recipes/crimson-fang.json` is a complete example. Its parts:

- **`tables`**: named lists of rows. A render or post entry with `"each": "<table>"` repeats once per
  row, replacing every `{key}` with that row's value.
- **`baseline`**: applied before every render:
  - `clear` shows a group but hides all its children, which suits colour groups such as `Background/W`,
    `Background/U` and so on.
  - `hide` turns layers off; `show` turns them on.
- **`renders`**: one full-canvas PNG each, named `raw/<name>.png`. Each starts from the baseline, then
  applies its own `hide` and `show`. Showing a layer also shows its parent groups.
- **`post`**: what becomes what.
  - **`sheets`**: full-canvas copies. Their art window must be transparent unless they set
    `"artWindow": false`.
  - **`crops`**: cut to the alpha bounds shared by the whole `group`. That gives one placement, such
    as `ptImage`, for every colour.
  - **`crowns`**: the pixels `with` adds over `without`, cut the same way. Use this for any decoration
    that sits _under_ other layers in the PSD, where cutting the layer out alone would paint over
    whatever covers it.
  - **`masks`**: alpha arithmetic over renders and earlier masks. `union` is a max, `minus` multiplies
    by (1 − alpha), and `rect` limits the mask to an area. `compareMasks` warns if two shapes that
    should match do not.
  - **`rightHalf`**: frame-kit's two-colour blend mask, solved from the PSD's own two-colour layers.
    For each pair it projects `pair − a` onto `b − a`, takes the median per column across all pairs,
    and reports how well `a + t(b − a)` rebuilds each pair (RMS, 0–255).
  - **`boxes`**: the layers that `boxes.draft.ts` reads its starting coordinates and font sizes from.

## How frame-kit composites two-colour cards

Use this to decide what your masks must cover:

| Card              | Composite                                                                                                                                                                                          |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Gold, two colours | The `m` base. Then colour 1 through `pinlines` and through `rules`, and colour 2 through the same masks × `rightHalf`. Anything outside those masks, normally the title and type bars, stays gold. |
| Hybrid            | Colour 1's base, colour 2 through `rightHalf`, then the `c2` sheet through `titleAndType`.                                                                                                         |
| Land              | The `land` family by identity. `base.l` is the colourless land.                                                                                                                                    |

The source of truth is `node_modules/@cardanvil/frame-kit/dist/layout/frameLayers.js`.
