#!/usr/bin/env node
/*
 * Generates the site's binary assets from its own pages, with Playwright
 * (Chromium). Re-run after changing the copy, then rebuild (`npm run build`):
 *
 *   public/documents/komikomi-service-guide.pdf   ← /brochure (A4)
 *   public/og-image.png                           ← /share-card #card (1200×630)
 *   src/app/icon.png, src/app/apple-icon.png      ← /share-card #mark
 *   src/assets/images/guide-*.webp                ← /brochure, the pages shown in the closing call to action
 *   src/assets/images/support-security.png        ← the shield icon below (no server needed)
 *
 * The logo itself comes from scripts/build-logo.mjs.
 *
 * Usage (with the site running, e.g. `npx next start -p 3100`):
 *   node scripts/build-assets.mjs [--base http://localhost:3100] [--only icon|pages|guide]
 *
 * Playwright is not a dependency of the site. Install it once outside the
 * project (`npx playwright install chromium`) and point PLAYWRIGHT_PATH at the
 * package (e.g. ~/.npm/_npx/<hash>/node_modules/playwright), or run
 * `npm i --no-save playwright` in the project.
 */
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : fallback;
};
const base = arg("--base", "http://localhost:3100");
const only = arg("--only", "all");

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright"));
} catch {
  console.error("Playwright not found: set PLAYWRIGHT_PATH or run `npm i --no-save playwright` (see the header of this file).");
  process.exit(1);
}

/* Support icon 05 (security): a shield with a tick, in the other icons' flat blue style. */
const SHIELD_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
  <path fill="#1c93d8" d="M128 14 222 50v70c0 62-39 106-94 124C73 226 34 182 34 120V50Z"/>
  <path fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" d="M82 128l32 32 62-64"/>
</svg>`;

const browser = await chromium.launch();
try {
  if (only === "all" || only === "icon") {
    const page = await browser.newPage({ viewport: { width: 256, height: 256 } });
    await page.setContent(`<html><body style="margin:0;background:transparent">${SHIELD_SVG}</body></html>`);
    const file = join(root, "src/assets/images/support-security.png");
    await page.locator("svg").screenshot({ path: file, omitBackground: true });
    console.log("wrote", file);
    await page.close();
  }

  if (only === "all" || only === "pages") {
    const context = await browser.newContext({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 1 });
    const page = await context.newPage();

    await page.goto(`${base}/share-card`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.locator("#card").screenshot({ path: join(root, "public/og-image.png") });
    console.log("wrote public/og-image.png");

    // The marks: transparent round corners, except the Apple touch icon, which
    // is a full square (iOS rounds the corners itself and fills transparency
    // with black). The page and body backgrounds are cleared first, because
    // omitBackground only removes the browser's default white.
    const prepareMark = (fullSquare) => {
      for (const element of [document.documentElement, document.body, document.querySelector("main")]) {
        if (!element) continue;
        element.style.transition = "none"; // the body fades its background
        element.style.background = "transparent";
      }
      if (fullSquare) document.getElementById("mark").style.borderRadius = "0";
    };
    // The element, scaled down by the browser.
    for (const [size, file, fullSquare] of [
      [192, "src/app/icon.png", false],
      [180, "src/app/apple-icon.png", true],
    ]) {
      const small = await browser.newContext({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: size / 512 });
      const smallPage = await small.newPage();
      await smallPage.goto(`${base}/share-card`, { waitUntil: "networkidle" });
      await smallPage.evaluate(() => document.fonts.ready);
      await smallPage.evaluate(prepareMark, fullSquare);
      await smallPage.locator("#mark").screenshot({ path: join(root, file), omitBackground: true });
      console.log("wrote", file);
      await small.close();
    }

    await page.goto(`${base}/brochure`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    mkdirSync(join(root, "public/documents"), { recursive: true });
    await page.pdf({
      path: join(root, "public/documents/komikomi-service-guide.pdf"),
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });
    console.log("wrote public/documents/komikomi-service-guide.pdf");
    await context.close();
  }

  if (only === "all" || only === "guide") {
    const context = await browser.newContext({ viewport: { width: 1000, height: 1200 }, deviceScaleFactor: 2 });
    const page = await context.newPage();
    await page.goto(`${base}/brochure`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const sheets = page.locator("main > section");
    for (const [index, name] of [
      [0, "cover"],
      [2, "feature"],
      [3, "price"],
    ]) {
      const file = `src/assets/images/guide-${name}.webp`;
      const png = await sheets.nth(index).screenshot();
      await sharp(png).resize({ width: 900 }).webp({ quality: 86 }).toFile(join(root, file));
      console.log("wrote", file);
    }
    await context.close();
  }
} finally {
  await browser.close();
}
