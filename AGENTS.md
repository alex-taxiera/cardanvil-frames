# AGENTS.md

Guide for coding agents working in this repository. Read [README.md](README.md) first — it is the
author's guide and this file does not repeat it.

<!-- intent-skills:start -->

## Skill Loading

Use the repository’s installed Intent. If it is unavailable, report the missing dependency instead of downloading a replacement.
Before editing files for a substantial task:

- Run `pnpm exec intent list` from the workspace root to see available local skills.
- If a listed skill matches the task, run `pnpm exec intent load <package>#<skill>` before changing files.
- Use the loaded `SKILL.md` guidance while making the change.
- Monorepos: when working across packages, run the skill check from the workspace root and prefer the local skill for the package being changed.
- Multiple matches: prefer the most specific local skill for the package or concern you are changing; load additional skills only when the task spans multiple packages or concerns.

<!-- intent-skills:end -->

## What this is

A repository of custom [Card Anvil](https://github.com/Card-Anvil) card frames, kept with
[Frame Studio](https://cardanvil.com/frame-studio). It began as a copy of the retired
Card-Anvil/frame-template. Frames are authored against
`@cardanvil/frame-kit` and published to GitHub releases as `.cardframe` bundles.

| Task         | Command                          |
| ------------ | -------------------------------- |
| Install      | `pnpm install`                   |
| New frame    | `pnpm new-frame`                 |
| Check frames | `pnpm validate`                  |
| Pack frames  | `pnpm build`                     |
| Typecheck    | `pnpm typecheck`                 |
| Lint         | `pnpm lint` / `pnpm lint:fix`    |
| Format       | `pnpm format` / `pnpm format:ci` |

Node 24+, pnpm (both pinned).

## Card dimensions — be exact

**A Magic card face is 63 × 88 mm.**

Never write **2.5 × 3.5 inches**. That is the poker-card size and it is wrong: 0.5 mm too wide and
0.9 mm too tall, about 24 × 43 pixels at 1200 DPI. It is the kind of error that propagates silently
into layout maths and documentation.

- Prefer **millimetres**. In inches the card is **2.48 × 3.46 in** — never round to 2.5 × 3.5.
- The **3264 × 4440 canvas is not the card face.** It is the full printed sheet _including bleed_:
  2.72 × 3.7 in (69.09 × 93.98 mm) at 1200 DPI, with roughly 3 mm of bleed per edge. Box
  coordinates are relative to that sheet, so `y: 0` is in the bleed, not the top of the card.
- When a number must appear in prose, say which of the two rectangles it describes.

## Conventions

- **Frames are data, not code.** A frame module exports one `Frame` object. Nothing in it runs at
  render time — that is what makes a frame distributable.
- **A barrel is an asset set.** `export { default as w } from "./w.png"` plus
  `import * as base from "./base"`. A barrel must export _only_ keys the target field accepts:
  passing one wholesale type-checks even with extra exports, because excess property checks do not
  apply to namespace objects, and those keys then enter the frame where nothing can resolve them.
- **Validate, do not just type.** `pnpm validate` parses every frame against the real schema, checks
  every asset resolves to a file, and round-trips it through the bundle format. Typing a config as
  `Frame` is weaker than what a loading app enforces.
- **A frame carries its own art.** Assets are imported, never fetched — the bundle is what gets
  installed, so a remote URL would simply be missing.
- **`frame.meta.json` marks a frame.** One per frame directory. It has no `version` field on
  purpose: every frame here is released together under the repository's version.
- Relative imports are extensionless, matching the frame packages upstream.

## Previewing in Card Anvil

`pnpm validate` checks structure; only the app shows pixels. `pnpm build` writes a `.cardframe` per
frame to `dist/`, which installs by dragging it onto the web or desktop app. For an edit loop, run
`pnpm watch` and link `dist/` from the desktop app (**Settings → Frames → Frame folder**), which
repacks into it on every save.

A linked folder is not an install — nothing is copied, and unlinking removes the frames from the
app. A failed rebuild leaves the previous bundle in place rather than dropping the frame, and an
edit that does not change the built output produces an identical bundle, so the app correctly does
nothing.

## Designing boxes with the studio

`pnpm studio` serves a visual editor at <http://localhost:4620> that draws every
box over the real frame art and **writes coordinate changes back into the source**.

Two things follow from that, both of which matter when you are working in this
repo alongside a person:

- Coordinates in `boxes.ts` can change without you editing them. If a file looks
  different from what you last wrote, the studio may have saved a drag. Re-read
  before editing rather than assuming your copy is current.
- A box value shared between layouts — spread from another box set, or supplied
  as a helper default — is one literal. Editing it moves every layout that reads
  it. The studio reports this; so should you, before changing such a value.

The studio refuses to edit anything it cannot trace to a literal, and verifies
the literal against the loaded frame before writing, so a value it cannot
account for is left alone rather than guessed at.

## Converting a Photoshop template

To build a frame's art from a layered `.psd`, such as a Proxyshop template, load the
`@cardanvil/frame-kit#psd-import` skill first (`pnpm exec intent load @cardanvil/frame-kit#psd-import`).
It covers the recipe, `pnpm psd export` and `pnpm psd assets`, and what to check in the report.

- `pnpm psd export` needs Windows with Photoshop and the template's fonts installed. If they are
  missing, say so rather than working around it.
- Keep the recipe next to the frame, as `frames/<slug>/psd-recipe.json`; Crimson Fang's is the
  worked example. `.psd-export/` is scratch and git-ignored. Never commit the PSD.
- The command writes art only. Barrels and `boxes.ts` are still written by hand, and
  `boxes.draft.ts` is a starting point for them. Re-running `pnpm psd assets` overwrites every
  asset the recipe names, so put fixes in the recipe, not in the PNGs.

## Adding a frame

Use `pnpm new-frame` rather than copying by hand — it derives the export name, the id and the
descriptor together, and refuses a slug or id another frame already claims.

## Releasing

Actions → **Release frames** → pick a bump → Run. The workflow computes the next version from the
newest `v*` tag, validates, commits the version, tags, packs, and publishes a GitHub release with
every `.cardframe`, every preview, and `frame-index.json`.

Never hand-edit `version` in `package.json`; the workflow owns it.

## Before you commit

`pnpm install` installs a husky pre-commit hook that runs what the `validate` workflow runs,
minus the tests: lint-staged fixes and formats the staged files, then `pnpm validate`,
`pnpm typecheck`, and a pack into `node_modules/.cache/frame-pack`. It takes a few seconds and
stops at the first failure, so a red PR should be a surprise.

To commit past it — a work-in-progress commit on a branch, say — use `git commit --no-verify`.
CI still has the final word.

## Commits

[Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/):
`<type>(<scope>): <description>`, imperative, lower case, no trailing period. Scope by frame where
it makes sense.

The default branch is **`main`**, and it should stay unprotected — the release workflow pushes a
version commit to it. If you protect it, allow `github-actions[bot]` to bypass the rules.
