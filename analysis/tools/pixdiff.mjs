// Full-page pixel comparison of the live site and the local rebuild.
//
// usage: node tools/pixdiff.mjs PATH WIDTHS OUTDIR [LOCAL_BASE]
//   e.g. node tools/pixdiff.mjs / 1440,390 pixdiff http://localhost:3100
//
// Both pages: Mac UA (same Google font builds as next/font), DPR 1, reduced
// motion, carousels frozen (setInterval >= 2 s ignored), scrolled through so
// every appear element is shown, then a 7 s settle.
// Live: the "Created in Studio" banner is removed (not part of the rebuild).
// Local: images get the aspect ratio of the resized file STUDIO's runtime would
// load at this size and DPR (its _small/_middle/_regular variants round their
// height down), so geometry is compared like for like. This is test-only.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const require = createRequire(import.meta.url);
const { chromium } = require('/home/ari/.npm/_npx/e41f203b7505f1fb/node_modules/playwright');

const [path = '/', widthsArg = '1440', outDir = 'pixdiff', localBase = 'http://localhost:3100'] = process.argv.slice(2);
const LIVE = 'https://komikomi-service.com';
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
fs.mkdirSync(outDir, { recursive: true });

// Source size and STUDIO variant flags (from the live file names: v-frms = full,
// regular, middle, small) of every image the rebuild pins with Img.
const STUDIO_IMAGES = {
  'bg-dot-grid': [2403, 1463, 'rms'],
  'problem-people': [1280, 706, 'ms'],
  'problem-divider': [2880, 157, 'rms'],
  'solution-woman-phone': [1920, 1281, 'rms'],
  'feature-02-laptop': [640, 427, 's'],
  'feature-stripes': [1600, 1200, 'ms'],
  'flow-step-01': [600, 597, 's'],
  'cta-wave-top': [2393, 109, 'rms'],
  'cta-wave-bottom': [2393, 109, 'rms'],
};

const freezeCarousels = () => {
  const orig = window.setInterval;
  window.setInterval = function (fn, ms, ...rest) {
    if (typeof ms === 'number' && ms >= 2000) return 0;
    return orig.call(window, fn, ms, ...rest);
  };
};

async function shoot(browser, base, width, isLocal) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1, userAgent: UA, reducedMotion: 'reduce' });
  await ctx.addInitScript(freezeCarousels);
  const page = await ctx.newPage();
  const t0 = Date.now();
  await page.goto(base + path, { waitUntil: 'networkidle', timeout: 90000 });
  const h0 = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h0 + 900; y += 300) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(100); }
  await page.waitForLoadState('networkidle');
  if (isLocal) {
    await page.evaluate((images) => {
      const dpr = window.devicePixelRatio || 1;
      const sizes = { s: 600, m: 1200, r: 1800 };
      for (const img of document.images) {
        const url = decodeURIComponent(img.currentSrc || img.src);
        const key = Object.keys(images).find((k) => url.includes(`/${k}.`));
        if (!key) continue;
        const [w, h, flags] = images[key];
        const r = img.getBoundingClientRect();
        const rw = r.width * dpr, rh = r.height * dpr;
        let pick = null;
        for (const f of ['s', 'm', 'r']) {
          if (!flags.includes(f)) continue;
          let ow = sizes[f], oh = sizes[f];
          if (w < h) ow = Math.ceil((sizes[f] / h) * w); else if (w > h) oh = Math.ceil((sizes[f] / w) * h);
          if (rw <= ow && rh <= oh) { pick = sizes[f]; break; }
        }
        if (pick === null) continue; // the original file: ratio already pinned
        const vw = w >= h ? pick : Math.floor((pick * w) / h);
        const vh = w >= h ? Math.floor((pick * h) / w) : pick;
        img.style.aspectRatio = `${vw} / ${vh}`;
      }
    }, STUDIO_IMAGES);
  } else {
    await page.evaluate(() => document.querySelectorAll('a.apps-studio-banner').forEach((a) => a.remove()));
  }
  const wait = 7000 - (Date.now() - t0);
  if (wait > 0) await page.waitForTimeout(wait);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(800);
  const buf = await page.screenshot({ fullPage: true });
  await ctx.close();
  return PNG.sync.read(buf);
}

function crop(png, w, h) {
  const out = new PNG({ width: w, height: h });
  for (let y = 0; y < h; y++) png.data.copy(out.data, y * w * 4, y * png.width * 4, y * png.width * 4 + w * 4);
  return out;
}

const browser = await chromium.launch();
const name = path === '/' ? 'home' : path.replace(/^\//, '').replace(/\//g, '-');
for (const width of widthsArg.split(',').map(Number)) {
  const live = await shoot(browser, LIVE, width, false);
  const local = await shoot(browser, localBase, width, true);
  const w = Math.min(live.width, local.width), h = Math.min(live.height, local.height);
  const a = crop(live, w, h), b = crop(local, w, h);
  const diff = new PNG({ width: w, height: h });
  const n = pixelmatch(a.data, b.data, diff.data, w, h, { threshold: 0.1, includeAA: false });
  // rows of 20px with differing pixels, merged into bands
  const bands = [];
  for (let y0 = 0; y0 < h; y0 += 20) {
    let c = 0;
    for (let y = y0; y < Math.min(h, y0 + 20); y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (diff.data[i] === 255 && diff.data[i + 1] === 0 && diff.data[i + 2] === 0) c++;
    }
    if (c) {
      const last = bands[bands.length - 1];
      if (last && last.to === y0) { last.to = y0 + 20; last.px += c; } else bands.push({ from: y0, to: y0 + 20, px: c });
    }
  }
  fs.writeFileSync(`${outDir}/${name}-${width}-live.png`, PNG.sync.write(a));
  fs.writeFileSync(`${outDir}/${name}-${width}-local.png`, PNG.sync.write(b));
  fs.writeFileSync(`${outDir}/${name}-${width}-diff.png`, PNG.sync.write(diff));
  console.log(`${name}@${width}: live ${live.width}x${live.height} local ${local.width}x${local.height}; ${n} px differ (${((n / (w * h)) * 100).toFixed(3)}%)`);
  for (const b of bands) console.log(`   y ${b.from}-${b.to}: ${b.px} px`);
}
await browser.close();
