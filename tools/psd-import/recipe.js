// Recipe reading and expansion, shared by run.js and post.js.
//
// A recipe is JSON:
//   frame     output folder name, and the frame's folder under frames/
//   tables    named lists of rows; a row is an object of placeholder values
//   baseline  { hide, show, clear } applied before every render (clear: groups
//             whose children all start hidden)
//   renders   [{ name, each?, show?, hide? }] — with `each: "<table>"` the
//             entry repeats per row, and every `{key}` in name/show/hide is
//             replaced by that row's value
//   post      instructions for post.js (see there)
import { readFileSync } from "node:fs";

export function readRecipe(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

export function fill(text, row) {
  return text.replace(/\{(\w+)\}/g, (whole, key) => {
    if (!(key in row)) {
      throw new Error(`No value for {${key}} in ${JSON.stringify(row)}`);
    }
    return row[key];
  });
}

export function rows(recipe, each) {
  if (!each) {
    return [{}];
  }
  const table = recipe.tables?.[each];
  if (!table) {
    throw new Error(`No table "${each}"`);
  }
  return table;
}

export function expandRecipe(recipe) {
  const out = [];
  const seen = new Set();
  for (const entry of recipe.renders ?? []) {
    for (const row of rows(recipe, entry.each)) {
      const name = fill(entry.name, row);
      if (seen.has(name)) {
        throw new Error(`Render "${name}" twice`);
      }
      seen.add(name);
      out.push({
        name,
        show: (entry.show ?? []).map((p) => fill(p, row)),
        hide: (entry.hide ?? []).map((p) => fill(p, row)),
      });
    }
  }
  return out;
}
