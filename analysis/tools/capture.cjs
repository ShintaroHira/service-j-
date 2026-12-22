const { chromium } = require('/home/ari/.npm/_npx/e41f203b7505f1fb/node_modules/playwright');
const fs = require('fs');
const [,, base, outDir, widthsArg, pagesArg] = process.argv;
const widths = (widthsArg || '1440,390').split(',').map(Number);
const pages = (pagesArg || '/').split(',');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const reqs = new Set();
  for (const w of widths) {
    const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, deviceScaleFactor: 1 });
    for (const p of pages) {
      const page = await ctx.newPage();
      page.on('request', r => reqs.add(r.resourceType() + ' ' + r.url()));
      await page.goto(base + p, { waitUntil: 'networkidle', timeout: 90000 });
      // scroll through to trigger appear animations / lazy images
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < h; y += 300) { await page.evaluate(y => window.scrollTo(0, y), y); await page.waitForTimeout(120); }
      await page.waitForTimeout(1500);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(800);
      const name = (p === '/' ? 'home' : p.replace(/^\//, '').replace(/\//g, '-')) + '-' + w;
      const total = await page.evaluate(() => document.documentElement.scrollHeight);
      fs.writeFileSync(`${outDir}/${name}.height.txt`, String(total));
      // chunked capture to avoid 16384px limit
      const chunk = 8000;
      for (let y = 0, i = 0; y < total; y += chunk, i++) {
        await page.screenshot({ path: `${outDir}/${name}-${i}.png`, fullPage: true, clip: { x: 0, y, width: w, height: Math.min(chunk, total - y) } });
      }
      await page.close();
    }
    await ctx.close();
  }
  fs.writeFileSync(`${outDir}/requests.txt`, [...reqs].sort().join('\n'));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
