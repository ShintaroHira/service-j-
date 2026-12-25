#!/usr/bin/env node
/*
 * Captures the screenshots of the WORKS section from the customers' live
 * sites:
 *
 *   src/assets/images/works/<id>-pc.webp   the first view on a 1440 × 900
 *                                          screen (16 : 10)
 *   src/assets/images/works/<id>-sp.webp   the first view on a 390 × 844
 *                                          phone, at 2× and scaled to 480px
 *
 * Run it again when a customer's site changes. The sites are listed below;
 * keep them in step with `works.items` in src/content/home.ts.
 *
 * Nothing on the sites is clicked. Cookie banners are hidden with CSS, not
 * accepted. The script waits for each first view's animations to finish.
 *
 * Playwright is not a dependency of the site: install it outside the project
 * (`npx playwright install chromium`) and point PLAYWRIGHT_PATH at it.
 *
 * Usage: PLAYWRIGHT_PATH=/path/to/node_modules/playwright \
 *          node scripts/build-works-shots.mjs [id …]
 */
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "../src/assets/images/works");

const SITES = [
  { id: "enman", url: "https://enmansozoku-niigata.jp/" },
  // The consent banner (WPConsent) sits in the shadow root of this element.
  { id: "fpc", url: "https://14fpc.com/", hide: "#wpconsent-container" },
  { id: "caro", url: "https://caro-group.jp/" },
];

/** Time for the first view's fade-ins and slides to settle (ms). */
const SETTLE = 6000;

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright"));
} catch {
  console.error("Playwright not found: set PLAYWRIGHT_PATH (see the header of this file).");
  process.exit(1);
}

const only = process.argv.slice(2);
const sites = only.length ? SITES.filter((s) => only.includes(s.id)) : SITES;
if (sites.length === 0) {
  console.error(`Unknown id. Known: ${SITES.map((s) => s.id).join(", ")}`);
  process.exit(1);
}
mkdirSync(OUT, { recursive: true });

async function capture(browser, site, options) {
  const context = await browser.newContext({ locale: "ja-JP", ...options });
  try {
    const page = await context.newPage();
    await page.goto(site.url, { waitUntil: "networkidle", timeout: 60_000 });
    if (site.hide) await page.addStyleTag({ content: `${site.hide} { display: none !important; }` });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(SETTLE);
    return await page.screenshot({ type: "png" });
  } finally {
    await context.close();
  }
}

const browser = await chromium.launch();
try {
  for (const site of sites) {
    const pc = await capture(browser, site, { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    await sharp(pc).webp({ quality: 82, effort: 6 }).toFile(join(OUT, `${site.id}-pc.webp`));

    const sp = await capture(browser, site, {
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    await sharp(sp).resize({ width: 480 }).webp({ quality: 82, effort: 6 }).toFile(join(OUT, `${site.id}-sp.webp`));

    console.log(`${site.id}: ${site.url}`);
  }
} finally {
  await browser.close();
}
