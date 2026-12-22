#!/usr/bin/env node
/*
 * Lists every fact the client still has to confirm (see src/content/markers.ts):
 *
 *   要確認  TBD("…") or 〔要確認：…〕   unknown — shown highlighted on the site
 *   仮      ASSUMED("…") or 〔仮：…〕   an assumption — shown as normal text
 *
 * Usage: npm run check:content            list them (exit 0)
 *        npm run check:content -- --strict  exit 1 while any remain (run before going live)
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(import.meta.url), "../..");
const strict = process.argv.includes("--strict");

const PATTERNS = [
  { kind: "要確認", re: /\bTBD\(\s*(["'`])((?:(?!\1).)*)\1\s*\)/g },
  { kind: "仮", re: /\bASSUMED\(\s*(["'`])((?:(?!\1).)*)\1\s*,?\s*\)/g },
  { kind: "要確認", re: /〔要確認：([^〕]*)〕/g, group: 1 },
  { kind: "仮", re: /〔仮：([^〕]*)〕/g, group: 1 },
];

// The marker helpers themselves and this script are not content.
const SKIP = new Set(["src/content/markers.ts", "src/components/ui/Rich.tsx"]);

function* files(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* files(path);
    else if (/\.(tsx?|mdx?)$/.test(name)) yield path;
  }
}

const found = [];
for (const path of files(join(root, "src"))) {
  const file = relative(root, path);
  if (SKIP.has(file)) continue;
  const text = readFileSync(path, "utf8");
  // The patterns allow line breaks inside a call, e.g. ASSUMED(\n  "…",\n).
  for (const { kind, re, group = 2 } of PATTERNS) {
    for (const match of text.matchAll(re)) {
      const line = text.slice(0, match.index).split("\n").length;
      found.push({ kind, file, line, note: match[group] });
    }
  }
}

found.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
const count = (kind) => found.filter((item) => item.kind === kind).length;

if (found.length === 0) {
  console.log("No placeholders or assumptions left.");
  process.exit(0);
}

for (const { kind, file, line, note } of found) {
  console.log(`${kind === "要確認" ? "要確認" : "仮　　"}  ${file}:${line}  ${note}`);
}
console.log(`\n要確認 (to supply): ${count("要確認")}   仮 (to confirm): ${count("仮")}`);
console.log("Replace each marker with the confirmed wording; see README.md → Content to confirm.");
process.exit(strict ? 1 : 0);
