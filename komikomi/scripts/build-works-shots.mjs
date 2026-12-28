#!/usr/bin/env node
/*
 * Captures the screenshots of the WORKS section from the live sites listed in
 * src/content/works.json:
 *
 *   src/assets/images/works/<id>-pc.webp   the first view on a 1440 × 900 screen
 *   src/assets/images/works/<id>-sp.webp   the first view on a 390 × 844 phone
 *   src/assets/images/works/index.ts       the list of the pictures (written
 *                                          by this script, don't edit it)
 *
 * Without arguments it captures the sites that have no pictures yet. Name the
 * ids to capture them again, for example when a customer's site has changed.
 *
 * Nothing on the sites is clicked. Cookie banners are hidden, not accepted;
 * `hide` in works.json names anything else that covers a site's first view.
 * Some sites refuse automated visits. Put a screenshot of your own (16 : 10,
 * at least 960px wide) at <id>-pc.webp and run the script to list it. A work
 * without <id>-pc.webp is left off the page; the phone's picture is optional.
 * SETTLE is the time in ms that a first view gets for its animations; a site
 * with a long opening needs more.
 *
 * Playwright is not a dependency of the site: install it outside the project
 * (`npx playwright install chromium`) and point PLAYWRIGHT_PATH at it.
 *
 * Usage: PLAYWRIGHT_PATH=/path/to/node_modules/playwright \
 *          [SETTLE=15000] node scripts/build-works-shots.mjs [id …]
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "src/assets/images/works");
const SETTLE = Number(process.env.SETTLE) || 7000;

const works = JSON.parse(readFileSync(join(ROOT, "src/content/works.json"), "utf8"));
const file = (id, kind) => join(OUT, `${id}-${kind}.webp`);
const captured = ({ id }) => existsSync(file(id, "pc"));

const only = process.argv.slice(2);
const unknown = only.filter((id) => !works.some((work) => work.id === id));
if (unknown.length) {
  console.error(`Not in src/content/works.json: ${unknown.join(", ")}`);
  process.exit(1);
}

// Some sites set their type for phones by the browser's name, not by the width.
const PHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";

const VIEWS = {
  pc: { width: 960, context: { viewport: { width: 1440, height: 900 } } },
  sp: {
    width: 320,
    context: {
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      userAgent: PHONE,
    },
  },
};

/** Runs in the page: hides whatever is fixed over it and speaks of cookies. */
function hideCookieBanners() {
  for (const element of document.querySelectorAll("body *")) {
    const { position } = getComputedStyle(element);
    const text = element.textContent;
    if ((position === "fixed" || position === "sticky") && text.length < 1500 && /cookie|クッキー/i.test(text)) {
      element.style.setProperty("display", "none", "important");
    }
  }
  // These sit in a shadow root, or carry a text of their own.
  for (const element of document.querySelectorAll("#onetrust-consent-sdk, #wpconsent-container, #shopify-pc__banner")) {
    element.style.setProperty("display", "none", "important");
  }
}

async function capture(browser, { id, url, hide }, kind) {
  const { width, context: options } = VIEWS[kind];
  const context = await browser.newContext({ locale: "ja-JP", timezoneId: "Asia/Tokyo", ...options });
  try {
    const page = await context.newPage();
    const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60_000 });
    if (response.status() >= 400) throw new Error(`the site answered ${response.status()}`);
    await page.waitForLoadState("load", { timeout: 20_000 }).catch(() => {});
    await page.waitForTimeout(SETTLE);
    await page.evaluate(hideCookieBanners);
    if (hide) await page.addStyleTag({ content: `${hide} { display: none !important; }` });
    const png = await page.screenshot({ type: "png" });
    await sharp(png).resize({ width }).webp({ quality: 80, effort: 6 }).toFile(file(id, kind));
  } finally {
    await context.close();
  }
}

/** The pictures' imports, so that Next.js bundles them. */
function writeIndex() {
  const ready = works.filter(captured);
  const pictures = ({ id }) =>
    [["desktop", "pc"], ["phone", "sp"]]
      .filter(([, kind]) => existsSync(file(id, kind)))
      .map(([view, kind]) => ({ view, kind, name: `${id}${kind === "pc" ? "Pc" : "Sp"}` }));
  const lines = [
    "// Written by scripts/build-works-shots.mjs. Don't edit it.",
    'import type { StaticImageData } from "next/image";',
    ...ready.flatMap((work) => pictures(work).map(({ kind, name }) => `import ${name} from "./${work.id}-${kind}.webp";`)),
    "",
    "export const shots: Partial<Record<string, { desktop: StaticImageData; phone?: StaticImageData }>> = {",
    ...ready.map((work) => `  ${work.id}: { ${pictures(work).map(({ view, name }) => `${view}: ${name}`).join(", ")} },`),
    "};",
    "",
  ];
  writeFileSync(join(OUT, "index.ts"), lines.join("\n"));
  const missing = works.filter((work) => !captured(work)).map(({ id }) => id);
  console.log(`${ready.length} works with pictures.${missing.length ? ` Left off the page, without: ${missing.join(", ")}` : ""}`);
}

const queue = works.filter((work) => (only.length ? only.includes(work.id) : !captured(work)));
if (queue.length) {
  const require = createRequire(import.meta.url);
  let chromium;
  try {
    ({ chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright"));
  } catch {
    console.error("Playwright not found: set PLAYWRIGHT_PATH (see the header of this file).");
    process.exit(1);
  }
  for (const work of queue) {
    // A new browser for each site: some of them use a lot of memory.
    const browser = await chromium.launch();
    try {
      await capture(browser, work, "pc");
      await capture(browser, work, "sp");
      console.log(`${work.id}: ${work.url}`);
    } catch (error) {
      console.error(`${work.id}: ${error.message.split("\n")[0]}`);
      process.exitCode = 1;
    } finally {
      await browser.close();
    }
  }
}
writeIndex();
