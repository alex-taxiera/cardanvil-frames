#!/usr/bin/env node
// Drive Photoshop to export a PSD's layers as full-canvas PNGs, per a recipe.
//
//   pnpm psd:export <recipe.json> --psd <file.psd> [--dump] [--only <prefix>]
//
// Output goes to .psd-export/<recipe.frame>/ (git-ignored): raw/<name>.png
// per render, layers.json with --dump, and export.log. Windows only: it talks
// to Photoshop over COM through PowerShell.
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { expandRecipe, readRecipe } from "./recipe.js";

const here = dirname(fileURLToPath(import.meta.url));

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    psd: { type: "string" },
    dump: { type: "boolean", default: false },
    "dump-only": { type: "boolean", default: false },
    only: { type: "string", multiple: true },
  },
});

const [recipePath] = positionals;
if (!recipePath || !values.psd) {
  console.error(
    "usage: pnpm psd:export <recipe.json> --psd <file.psd> [--dump] [--dump-only] [--only <prefix>]",
  );
  process.exit(2);
}

const recipe = readRecipe(recipePath);
const out = resolve(".psd-export", recipe.frame);
mkdirSync(join(out, "raw"), { recursive: true });

let renders = values["dump-only"] ? [] : expandRecipe(recipe);
if (values.only?.length) {
  renders = renders.filter((r) =>
    values.only.some((p) => r.name.startsWith(p)),
  );
}

const config = {
  psd: resolve(values.psd).replaceAll("\\", "/"),
  out: out.replaceAll("\\", "/"),
  dump: values.dump || values["dump-only"],
  baseline: recipe.baseline ?? {},
  renders,
};

const script = join(out, "_run.jsx");
writeFileSync(
  script,
  `var PSD_IMPORT = ${JSON.stringify(config)};\n` +
    readFileSync(join(here, "export.jsx"), "utf8"),
);

console.log(`Exporting ${renders.length} render(s) to ${out}`);
console.log(`Progress: ${join(out, "export.log")}`);

const ps = `$ErrorActionPreference = 'Stop'
$app = New-Object -ComObject Photoshop.Application
$app.DoJavaScriptFile('${script.replaceAll("'", "''")}') | Out-Null`;

const child = spawn(
  "powershell.exe",
  ["-NoProfile", "-NonInteractive", "-Command", ps],
  {
    stdio: "inherit",
  },
);
child.on("exit", (code) => {
  const tail = readFileSync(join(out, "export.log"), "utf8")
    .trim()
    .split("\n")
    .at(-1);
  console.log(tail);
  process.exit(code === 0 && tail === "DONE" ? 0 : 1);
});
