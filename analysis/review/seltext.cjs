const { chromium } = require('/home/ari/.npm/_npx/e41f203b7505f1fb/node_modules/playwright');
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
(async () => {
  const browser = await chromium.launch();
  const out = {};
  for (const [k, base] of [['live', 'https://komikomi-service.com'], ['local', 'http://localhost:3100']]) for (const path of (process.env.PAGES ? process.env.PAGES.split(',') : ['/', '/contact'])) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, userAgent: UA, reducedMotion: 'reduce', serviceWorkers: 'block' });
    await ctx.route('**/*', (r) => (['GET', 'HEAD'].includes(r.request().method()) ? r.continue() : r.fulfill({ status: 200, body: '{}' })));
    await ctx.addInitScript(() => { const si = window.setInterval; window.setInterval = (fn, ms, ...a) => (ms >= 2000 ? 0 : si(fn, ms, ...a)); });
    const page = await ctx.newPage();
    await page.goto(base + path, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.querySelectorAll('.apps-studio-banner').forEach((a) => a.remove()));
    await page.waitForTimeout(1500);
    out[k + path] = await page.evaluate(() => { const s = getSelection(); s.removeAllRanges(); const r = document.createRange(); r.selectNodeContents(document.body); s.addRange(r); return s.toString(); });
    await ctx.close();
  }
  await browser.close();
  require('fs').writeFileSync(process.argv[2], JSON.stringify(out));
})();
