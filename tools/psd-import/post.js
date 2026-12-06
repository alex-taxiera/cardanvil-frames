#!/usr/bin/env node
// Turn Photoshop's raw renders into frame assets, per the recipe's `post`.
//
//   pnpm psd:post <recipe.json> [--skip-assets]
//
// Reads .psd-export/<frame>/raw/, writes assets under post.frameDir, and
// writes .psd-export/<frame>/report.json and boxes.draft.ts. Exits non-zero
// if a check fails.
//
// post: {
//   frameDir      where assets go, e.g. "frames/crimson-fang"
//   canvas        [width, height]
//   artWindow     [x, y, w, h]; every `sheets` image must be clear inside it
//   sheets        [{ from, to, each?, artWindow? }]  full-canvas copies
//   crops         [{ from, to, each?, group }]       cut to the group's shared
//                                                    alpha bounds
//   crowns        [{ with, without, to, each?, group }]  the pixels `with`
//                 adds over `without`, cut to the group's shared bounds
//   masks         { name: { union: [src], minus?: [name|src], rect?: [x,y,w,h] } }
//                 src is a raw render (its alpha) or an earlier mask name;
//                 minus multiplies by (1 - alpha)
//   writeMasks    { name: "path" }
//   rightHalf     { each, pair, a, b, within: [mask], to, maxRms, minSamples?,
//                   gold?, carve?: [mask], goldGrow? } — with `gold`, pixels
//                 every pair draws as the gold sheet does are cut from `carve`
//   boxes         { key: { layer, text?: true } }  for boxes.draft.ts
// }
// `{key}` placeholders in from/to/with/without/pair/a/b expand per row of
// the `each` table, as in the renders.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import sharp from "sharp";

import { fill, readRecipe, rows } from "./recipe.js";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { "skip-assets": { type: "boolean", default: false } },
});
const [recipePath] = positionals;
if (!recipePath) {
  console.error("usage: pnpm psd:post <recipe.json> [--skip-assets]");
  process.exit(2);
}

const recipe = readRecipe(recipePath);
const post = recipe.post;
const exportDir = resolve(".psd-export", recipe.frame);
const rawDir = join(exportDir, "raw");
const frameDir = resolve(post.frameDir);
const [W, H] = post.canvas ?? [3264, 4440];
const writeAssets = !values["skip-assets"];

const report = {
  failures: [],
  warnings: [],
  placements: {},
  rightHalf: {},
  masks: {},
  sizes: {},
};
const fail = (msg) => {
  report.failures.push(msg);
  console.error("FAIL " + msg);
};
const warn = (msg) => {
  report.warnings.push(msg);
  console.warn("warn " + msg);
};

// ---- image io ----

const cache = new Map();
/** RGBA pixels of a raw render, checked to be full canvas. */
async function raw(name) {
  if (cache.has(name)) {
    return cache.get(name);
  }
  const { data, info } = await sharp(join(rawDir, name + ".png"))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  if (info.width !== W || info.height !== H) {
    fail(`${name} is ${info.width}x${info.height}, not ${W}x${H}`);
  }
  if (cache.size > 6) {
    cache.delete(cache.keys().next().value);
  }
  cache.set(name, data);
  return data;
}

async function writePng(rel, data, width, height) {
  if (!writeAssets) {
    return;
  }
  const out = join(frameDir, rel);
  mkdirSync(dirname(out), { recursive: true });
  const info = await sharp(data, { raw: { width, height, channels: 4 } })
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toFile(out);
  report.sizes[rel] = info.size;
}

function expand(entry, fields) {
  return rows(recipe, entry.each).map((row) =>
    Object.fromEntries(
      fields.filter((f) => f in entry).map((f) => [f, fill(entry[f], row)]),
    ),
  );
}

// ---- sheets ----

function clearInside(data, [x, y, w, h]) {
  let max = 0;
  for (let j = y; j < y + h; j++) {
    for (let i = x; i < x + w; i++) {
      max = Math.max(max, data[(j * W + i) * 4 + 3]);
    }
  }
  return max;
}

async function sheets() {
  for (const entry of post.sheets ?? []) {
    for (const { from, to } of expand(entry, ["from", "to"])) {
      const data = await raw(from);
      const win = entry.artWindow === false ? null : post.artWindow;
      if (win) {
        const max = clearInside(data, win);
        if (max > 0) {
          fail(`${from}: art window not clear (max alpha ${max})`);
        }
      }
      await writePng(to, data, W, H);
      console.log(`sheet ${from} -> ${to}`);
    }
  }
}

// ---- crops and crowns ----

function bboxOf(data, keep) {
  let x0 = W;
  let y0 = H;
  let x1 = -1;
  let y1 = -1;
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      if (keep(j * W + i)) {
        if (i < x0) {
          x0 = i;
        }
        if (i > x1) {
          x1 = i;
        }
        if (j < y0) {
          y0 = j;
        }
        if (j > y1) {
          y1 = j;
        }
      }
    }
  }
  return x1 < 0 ? null : [x0, y0, x1 + 1, y1 + 1];
}

function unionBox(a, b) {
  if (!a) {
    return b;
  }
  if (!b) {
    return a;
  }
  return [
    Math.min(a[0], b[0]),
    Math.min(a[1], b[1]),
    Math.max(a[2], b[2]),
    Math.max(a[3], b[3]),
  ];
}

function cut(data, [x0, y0, x1, y1]) {
  const w = x1 - x0;
  const h = y1 - y0;
  const out = Buffer.alloc(w * h * 4);
  for (let j = 0; j < h; j++) {
    data.copy(out, j * w * 4, ((y0 + j) * W + x0) * 4, ((y0 + j) * W + x1) * 4);
  }
  return { out, w, h };
}

async function crops() {
  const groups = new Map();
  for (const entry of post.crops ?? []) {
    for (const item of expand(entry, ["from", "to"])) {
      const data = await raw(item.from);
      const box = bboxOf(data, (p) => data[p * 4 + 3] > 0);
      if (!box) {
        fail(`${item.from}: empty`);
        continue;
      }
      const g = groups.get(entry.group) ?? { box: null, items: [] };
      g.box = unionBox(g.box, box);
      g.items.push({ to: item.to, from: item.from });
      groups.set(entry.group, g);
    }
  }
  for (const entry of post.crowns ?? []) {
    for (const item of expand(entry, ["with", "without", "to"])) {
      const a = await raw(item.with);
      const b = await raw(item.without);
      const added = Buffer.alloc(W * H * 4);
      let n = 0;
      for (let p = 0; p < W * H; p++) {
        const o = p * 4;
        if (
          Math.abs(a[o] - b[o]) > 2 ||
          Math.abs(a[o + 1] - b[o + 1]) > 2 ||
          Math.abs(a[o + 2] - b[o + 2]) > 2 ||
          Math.abs(a[o + 3] - b[o + 3]) > 2
        ) {
          a.copy(added, o, o, o + 4);
          n++;
        }
      }
      const box = bboxOf(added, (p) => added[p * 4 + 3] > 0);
      if (!box || n === 0) {
        fail(`${item.with}: adds nothing over ${item.without}`);
        continue;
      }
      const g = groups.get(entry.group) ?? { box: null, items: [] };
      g.box = unionBox(g.box, box);
      g.items.push({ to: item.to, data: added });
      groups.set(entry.group, g);
    }
  }
  for (const [name, g] of groups) {
    report.placements[name] = {
      x: g.box[0],
      y: g.box[1],
      width: g.box[2] - g.box[0],
      height: g.box[3] - g.box[1],
    };
    for (const item of g.items) {
      const data = item.data ?? (await raw(item.from));
      const { out, w, h } = cut(data, g.box);
      await writePng(item.to, out, w, h);
      console.log(
        `crop ${name} -> ${item.to} (${w}x${h} at ${g.box[0]},${g.box[1]})`,
      );
    }
  }
}

// ---- masks ----

const masks = new Map();

async function alphaOf(src) {
  if (masks.has(src)) {
    return masks.get(src);
  }
  const data = await raw(src);
  const a = new Float32Array(W * H);
  for (let p = 0; p < W * H; p++) {
    a[p] = data[p * 4 + 3] / 255;
  }
  return a;
}

async function buildMasks() {
  for (const [name, spec] of Object.entries(post.masks ?? {})) {
    const m = new Float32Array(W * H);
    for (const src of spec.union) {
      const a = await alphaOf(src);
      for (let p = 0; p < W * H; p++) {
        m[p] = Math.max(m[p], a[p]);
      }
    }
    for (const src of spec.minus ?? []) {
      const a = await alphaOf(src);
      for (let p = 0; p < W * H; p++) {
        m[p] *= 1 - a[p];
      }
    }
    if (spec.rect) {
      const [x, y, w, h] = spec.rect;
      for (let j = 0; j < H; j++) {
        for (let i = 0; i < W; i++) {
          if (i < x || i >= x + w || j < y || j >= y + h) {
            m[j * W + i] = 0;
          }
        }
      }
    }
    masks.set(name, m);
    let covered = 0;
    for (let p = 0; p < W * H; p++) {
      covered += m[p];
    }
    report.masks[name] = { coverage: +(covered / (W * H)).toFixed(4) };
    console.log(
      `mask ${name}: ${((100 * covered) / (W * H)).toFixed(1)}% of the sheet`,
    );
  }
  for (const [name, compare] of Object.entries(post.compareMasks ?? {})) {
    const a = await alphaOf(compare[0]);
    const b = await alphaOf(compare[1]);
    let diff = 0;
    for (let p = 0; p < W * H; p++) {
      diff += Math.abs(a[p] - b[p]);
    }
    report.masks[name] = {
      ...report.masks[name],
      differs: +(diff / (W * H)).toFixed(5),
    };
    if (diff / (W * H) > 0.0005) {
      warn(
        `${compare[0]} and ${compare[1]} have different shapes (${(diff / (W * H)).toFixed(5)})`,
      );
    }
  }
}

function maskPixels(m) {
  const out = Buffer.alloc(W * H * 4);
  for (let p = 0; p < W * H; p++) {
    out[p * 4] = 255;
    out[p * 4 + 1] = 255;
    out[p * 4 + 2] = 255;
    out[p * 4 + 3] = Math.round(Math.min(1, Math.max(0, m[p])) * 255);
  }
  return out;
}

async function writeMasks() {
  for (const [name, to] of Object.entries(post.writeMasks ?? {})) {
    const m = masks.get(name);
    if (!m) {
      fail(`writeMasks: no mask "${name}"`);
      continue;
    }
    await writePng(to, maskPixels(m), W, H);
    console.log(`mask ${name} -> ${to}`);
  }
}

// ---- rightHalf: the blend between a pair's two colours, solved from the
// PSD's own two-colour layers ----

async function solveRightHalf() {
  const spec = post.rightHalf;
  if (!spec) {
    return;
  }
  const region = new Float32Array(W * H);
  for (const name of spec.within) {
    const m = masks.get(name) ?? (await alphaOf(name));
    for (let p = 0; p < W * H; p++) {
      region[p] = Math.max(region[p], m[p]);
    }
  }
  const items = expand(spec, ["pair", "a", "b"]);
  // Per pair, per column: the median of t over usable pixels.
  const profiles = [];
  for (const { pair, a, b } of items) {
    const X = await raw(pair);
    const A = await raw(a);
    const B = await raw(b);
    const cols = Array.from({ length: W }, () => []);
    for (let p = 0; p < W * H; p++) {
      if (region[p] < 0.99) {
        continue;
      }
      const o = p * 4;
      const d0 = B[o] - A[o];
      const d1 = B[o + 1] - A[o + 1];
      const d2 = B[o + 2] - A[o + 2];
      const dd = d0 * d0 + d1 * d1 + d2 * d2;
      if (dd < 40 * 40) {
        continue;
      }
      const t =
        ((X[o] - A[o]) * d0 +
          (X[o + 1] - A[o + 1]) * d1 +
          (X[o + 2] - A[o + 2]) * d2) /
        dd;
      cols[p % W].push(Math.min(1, Math.max(0, t)));
    }
    profiles.push(
      cols.map((c) => (c.length >= (spec.minSamples ?? 50) ? median(c) : NaN)),
    );
  }
  let profile = Array.from({ length: W }, (_, i) =>
    median(profiles.map((pr) => pr[i]).filter((v) => !Number.isNaN(v))),
  );
  profile = fillGaps(profile);
  profile = smooth(profile, spec.smooth ?? 9);

  const m = new Float32Array(W * H);
  for (let p = 0; p < W * H; p++) {
    m[p] = profile[p % W];
  }
  masks.set("rightHalf", m);
  const at = (f) => profile.findIndex((v) => v >= f);
  report.rightHalf.profile = { "10%": at(0.1), "50%": at(0.5), "90%": at(0.9) };
  console.log(
    `rightHalf: 10% at x ${at(0.1)}, 50% at x ${at(0.5)}, 90% at x ${at(0.9)}`,
  );

  // How well A + t(B - A) rebuilds each pair inside the region, in 0-255.
  for (const { pair, a, b } of items) {
    const X = await raw(pair);
    const A = await raw(a);
    const B = await raw(b);
    let se = 0;
    let n = 0;
    for (let p = 0; p < W * H; p++) {
      if (region[p] < 0.99) {
        continue;
      }
      const t = m[p];
      const o = p * 4;
      for (let c = 0; c < 3; c++) {
        const e = A[o + c] + t * (B[o + c] - A[o + c]) - X[o + c];
        se += e * e;
        n++;
      }
    }
    const rms = Math.sqrt(se / n);
    report.rightHalf[pair] = +rms.toFixed(2);
    const line = `rightHalf ${pair}: rms ${rms.toFixed(2)}`;
    if (spec.gold) {
      console.log(line); // judged after the gold-owned pixels are carved out
    } else if (rms > (spec.maxRms ?? 3)) {
      warn(line + ` (over ${spec.maxRms ?? 3})`);
    } else {
      console.log(line);
    }
  }
  if (spec.gold) {
    await carveGoldOwned(spec, items, region, m);
  }
  if (spec.to) {
    await writePng(spec.to, maskPixels(m), W, H);
  }
}

// Pixels that every pair draws exactly as the gold frame does, not as a blend
// of its two colours: ornaments only the gold art has. frame-kit lays the
// colours over the gold base through the `carve` masks, which would paint over
// them, so cut them out of those masks and let gold show.
async function carveGoldOwned(spec, items, region, t) {
  const G = await raw(spec.gold);
  const votes = new Uint8Array(W * H);
  for (const { pair, a, b } of items) {
    const X = await raw(pair);
    const A = await raw(a);
    const B = await raw(b);
    for (let p = 0; p < W * H; p++) {
      if (region[p] === 0) {
        continue;
      }
      const o = p * 4;
      let blend = 0;
      let gold = 0;
      for (let c = 0; c < 3; c++) {
        const e = A[o + c] + t[p] * (B[o + c] - A[o + c]) - X[o + c];
        const g = G[o + c] - X[o + c];
        blend += e * e;
        gold += g * g;
      }
      if (blend > 20 * 20 * 3 && gold < 8 * 8 * 3) {
        votes[p]++;
      }
    }
  }
  const need = Math.ceil(items.length / 2);
  let owned = new Float32Array(W * H);
  for (let p = 0; p < W * H; p++) {
    owned[p] = votes[p] >= need ? 1 : 0;
  }
  // Grow by a pixel and soften, so the ornaments' anti-aliased edges go too.
  owned = boxBlur(dilate(owned, spec.goldGrow ?? 2), 1);
  let n = 0;
  for (let p = 0; p < W * H; p++) {
    n += owned[p];
  }
  report.rightHalf.goldOwnedPixels = Math.round(n);
  console.log(
    `rightHalf: ${Math.round(n)} px drawn as gold in every pair; carved from ${spec.carve.join(", ")}`,
  );
  for (const name of spec.carve) {
    const mask = masks.get(name);
    for (let p = 0; p < W * H; p++) {
      mask[p] *= 1 - owned[p];
    }
  }
  // The rebuilt pairs, with gold kept where the pairs keep it.
  for (const { pair, a, b } of items) {
    const X = await raw(pair);
    const A = await raw(a);
    const B = await raw(b);
    let se = 0;
    let cnt = 0;
    for (let p = 0; p < W * H; p++) {
      if (region[p] < 0.99) {
        continue;
      }
      const o = p * 4;
      for (let c = 0; c < 3; c++) {
        const blend = A[o + c] + t[p] * (B[o + c] - A[o + c]);
        const e = owned[p] * G[o + c] + (1 - owned[p]) * blend - X[o + c];
        se += e * e;
        cnt++;
      }
    }
    const rms = Math.sqrt(se / cnt);
    report.rightHalf[pair] = +rms.toFixed(2);
    const line = `rightHalf ${pair} with gold kept: rms ${rms.toFixed(2)}`;
    if (rms > (spec.maxRms ?? 3)) {
      fail(line + ` (over ${spec.maxRms ?? 3})`);
    } else {
      console.log(line);
    }
  }
}

function dilate(m, r) {
  let cur = m;
  for (let k = 0; k < r; k++) {
    const next = Float32Array.from(cur);
    for (let j = 1; j < H - 1; j++) {
      for (let i = 1; i < W - 1; i++) {
        const p = j * W + i;
        if (
          cur[p] === 0 &&
          (cur[p - 1] || cur[p + 1] || cur[p - W] || cur[p + W])
        ) {
          next[p] = 1;
        }
      }
    }
    cur = next;
  }
  return cur;
}

function boxBlur(m, r) {
  const out = new Float32Array(W * H);
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      let s = 0;
      let n = 0;
      for (let dj = -r; dj <= r; dj++) {
        for (let di = -r; di <= r; di++) {
          const y = j + dj;
          const x = i + di;
          if (x >= 0 && x < W && y >= 0 && y < H) {
            s += m[y * W + x];
            n++;
          }
        }
      }
      out[j * W + i] = s / n;
    }
  }
  return out;
}

function median(values) {
  if (values.length === 0) {
    return NaN;
  }
  const s = Float64Array.from(values).sort();
  const h = s.length >> 1;
  return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2;
}

function fillGaps(profile) {
  const out = profile.slice();
  const known = out
    .map((v, i) => (Number.isNaN(v) ? -1 : i))
    .filter((i) => i >= 0);
  if (known.length === 0) {
    fail("rightHalf: no usable pixels");
    return out.map((_, i) => (i < W / 2 ? 0 : 1));
  }
  for (let i = 0; i < out.length; i++) {
    if (!Number.isNaN(out[i])) {
      continue;
    }
    const left = known.findLast((k) => k < i);
    const right = known.find((k) => k > i);
    if (left === undefined) {
      out[i] = 0;
    } else if (right === undefined) {
      out[i] = 1;
    } else {
      out[i] =
        out[left] + ((out[right] - out[left]) * (i - left)) / (right - left);
    }
  }
  return out;
}

function smooth(profile, radius) {
  return profile.map((_, i) => {
    let s = 0;
    let n = 0;
    for (
      let k = Math.max(0, i - radius);
      k <= Math.min(profile.length - 1, i + radius);
      k++
    ) {
      s += profile[k];
      n++;
    }
    return s / n;
  });
}

// ---- boxes.draft.ts ----

function draftBoxes() {
  if (!post.boxes) {
    return;
  }
  const tree = JSON.parse(readFileSync(join(exportDir, "layers.json"), "utf8"));
  // Names may contain "/", so the longest run of segments naming a child wins.
  const find = (path) => {
    const parts = path.split("/");
    let nodes = tree.layers;
    let hit = null;
    let i = 0;
    while (i < parts.length) {
      hit = null;
      for (let j = parts.length; j > i && !hit; j--) {
        const name = parts.slice(i, j).join("/");
        hit = nodes.find((n) => n.name === name) ?? null;
        if (hit) {
          i = j;
        }
      }
      if (!hit) {
        return null;
      }
      nodes = hit.children ?? [];
    }
    return hit;
  };
  const lines = [
    "// Drafted by tools/psd-import/post.js from layers.json. Starting values only:",
    "// curate them into the frame's boxes.ts, then tune in `pnpm studio`.",
    "// fontSize is the PSD's effective type size: px x 0.75 (frame-kit px = pt x 4/3).",
    "",
    "export const draft = {",
  ];
  for (const [key, spec] of Object.entries(post.boxes)) {
    const layer = find(spec.layer);
    if (!layer) {
      warn(`boxes.${key}: no layer ${spec.layer}`);
      continue;
    }
    const [x0, y0, x1, y1] = layer.bounds;
    const box = { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
    const t = layer.text;
    if (t?.sizePx) {
      box.fontSize = Math.round(t.sizePx * 0.75 * 10) / 10;
    }
    if (t?.color && t.color !== "000000") {
      box.color = "#" + t.color.toLowerCase();
    }
    const note = t
      ? ` // ${t.font}, ${t.justification}, ink bounds`
      : ` // ${spec.layer}`;
    lines.push(
      `  ${key}: ${JSON.stringify(box).replace(/"(\w+)":/g, "$1: ")},${note}`,
    );
  }
  for (const [name, at] of Object.entries(report.placements)) {
    lines.push(
      `  // ${name} placement: x ${at.x}, y ${at.y} (${at.width}x${at.height})`,
    );
  }
  lines.push("};", "");
  writeFileSync(join(exportDir, "boxes.draft.ts"), lines.join("\n"));
  console.log(`wrote ${join(exportDir, "boxes.draft.ts")}`);
}

// ---- run ----

await sheets();
await crops();
await buildMasks();
await solveRightHalf();
await writeMasks();
draftBoxes();

const total = Object.values(report.sizes).reduce((a, b) => a + b, 0);
report.totalBytes = total;
console.log(
  `assets: ${Object.keys(report.sizes).length} files, ${(total / 1048576).toFixed(1)} MiB`,
);
writeFileSync(join(exportDir, "report.json"), JSON.stringify(report, null, 2));
if (report.failures.length) {
  console.error(`${report.failures.length} check(s) failed; see report.json`);
  process.exit(1);
}
