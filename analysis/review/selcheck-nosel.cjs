// Select all text on a page and screenshot it, on the live site and the rebuild, then count differing pixels
// outside image boxes (boxes from the live page itself).
// usage: node selcheck.cjs PATH WIDTH OUTDIR
const { chromium } = require('/home/ari/.npm/_npx/e41f203b7505f1fb/node_modules/playwright');
const fs = require('fs');
const { PNG } = require('/home/ari/Documents/service(j)/analysis/tools/node_modules/pngjs');
const pm = require('/home/ari/Documents/service(j)/analysis/tools/node_modules/pixelmatch');
const pixelmatch = pm.default || pm;
const [path, widthArg, outDir] = process.argv.slice(2);
const width = +widthArg;
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
fs.mkdirSync(outDir, { recursive: true });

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
async function shoot(browser, base) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, userAgent: UA, reducedMotion: 'reduce', serviceWorkers: 'block' });
  await ctx.route('**/*', (r) => (['GET', 'HEAD'].includes(r.request().method()) ? r.continue() : r.fulfill({ status: 200, body: '{}' })));
  await ctx.addInitScript(() => { const si = window.setInterval; window.setInterval = (fn, ms, ...a) => (ms >= 2000 ? 0 : si(fn, ms, ...a)); });
  const page = await ctx.newPage();
  await page.goto(base + path, { waitUntil: 'networkidle' });
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h + 900; y += 300) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(80); }
  await page.evaluate(() => document.querySelectorAll('.apps-studio-banner').forEach((a) => a.remove()));
  if (base.includes('localhost')) await page.evaluate((images) => {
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
  await page.waitForTimeout(5000);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  if (!process.env.NOSEL)  await page.evaluate(() => { const s = getSelection(); s.removeAllRanges(); const r = document.createRange(); r.selectNodeContents(document.body); s.addRange(r); });
  await page.waitForTimeout(300);
  const boxes = await page.evaluate(() => [...document.querySelectorAll('*')].filter((e) => e.tagName === 'IMG' || e.tagName === 'svg' || /url\(/.test(getComputedStyle(e).backgroundImage) || /(^| )image--/.test(e.className)).map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top + scrollY, r.width, r.height]; }).filter((b) => b[2] > 0 && b[3] > 0));
  const selected = await page.evaluate(() => getSelection().toString().length);
  const buf = await page.screenshot({ fullPage: true });
  await ctx.close();
  return { png: PNG.sync.read(buf), boxes, selected };
}

(async () => {
  const browser = await chromium.launch();
  const live = await shoot(browser, 'https://komikomi-service.com');
  const local = await shoot(browser, 'http://localhost:3100');
  await browser.close();
  const w = Math.min(live.png.width, local.png.width), h = Math.min(live.png.height, local.png.height);
  const crop = (p) => { const o = new PNG({ width: w, height: h }); for (let y = 0; y < h; y++) p.data.copy(o.data, y * w * 4, y * p.width * 4, y * p.width * 4 + w * 4); return o; };
  const a = crop(live.png), b = crop(local.png), d = new PNG({ width: w, height: h });
  const n = pixelmatch(a.data, b.data, d.data, w, h, { threshold: 0.1, includeAA: false });
  let outside = 0; const where = {};
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (!(d.data[i] > 200 && d.data[i + 1] < 80 && d.data[i + 2] < 80)) continue;
    if (live.boxes.some(([bx, by, bw, bh]) => x >= bx - 1 && x < bx + bw + 1 && y >= by - 1 && y < by + bh + 1)) continue;
    outside++; const k = Math.floor(y / 50) * 50; where[k] = (where[k] || 0) + 1;
  }
  const name = (path === '/' ? 'home' : path.slice(1).replace(/\//g, '-')) + '-' + width;
  fs.writeFileSync(`${outDir}/${name}-sel-live.png`, PNG.sync.write(a));
  fs.writeFileSync(`${outDir}/${name}-sel-local.png`, PNG.sync.write(b));
  fs.writeFileSync(`${outDir}/${name}-sel-diff.png`, PNG.sync.write(d));
  console.log(`${name}: page ${live.png.width}x${live.png.height} / ${local.png.width}x${local.png.height}; selected chars live ${live.selected} local ${local.selected}; ${n} px differ, ${outside} outside images`, JSON.stringify(where).slice(0, 300));
})().catch((e) => { console.error(e); process.exit(1); });
