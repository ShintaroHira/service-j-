// Interleaved timing of the jump to a #hash on first load: live vs local, same conditions.
// usage: node hashtime.cjs ROUNDS OUT.json
const { chromium } = require('/home/ari/.npm/_npx/e41f203b7505f1fb/node_modules/playwright');
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const SITES = [['live', 'https://komikomi-service.com'], ['local', 'http://localhost:3100']];
const CASES = [['flow', 1440], ['faq', 1440], ['price', 390], ['support', 390]];
(async () => {
  const rounds = Number(process.argv[2] || 3);
  const browser = await chromium.launch();
  const out = [];
  for (let r = 0; r < rounds; r++) for (const [hash, w] of CASES) for (const [site, base] of r % 2 ? [...SITES].reverse() : SITES) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, userAgent: UA, serviceWorkers: 'block' });
    await ctx.route('**/*', (rt) => (['GET', 'HEAD'].includes(rt.request().method()) ? rt.continue() : rt.fulfill({ status: 200, body: '{}' })));
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      window.__ys = [];
      const tick = () => { window.__ys.push([Math.round(performance.now()), Math.round(scrollY)]); if (performance.now() < 4000) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
      addEventListener('scroll', () => { if (!window.__firstScroll) window.__firstScroll = Math.round(performance.now()); }, { once: true });
    });
    await page.goto(base + '/#' + hash, { waitUntil: 'load' });
    await page.waitForTimeout(3000);
    const res = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0];
      const fcp = performance.getEntriesByName('first-contentful-paint')[0];
      const firstNZ = window.__ys.find(([, y]) => y > 0);
      return {
        ttfb: Math.round(nav.responseStart), domInteractive: Math.round(nav.domInteractive), dcl: Math.round(nav.domContentLoadedEventStart),
        fcp: fcp ? Math.round(fcp.startTime) : null, firstFrame: window.__ys[0] ? window.__ys[0][0] : null,
        firstScrollEvent: window.__firstScroll || null, firstNonZeroFrame: firstNZ ? firstNZ[0] : null,
        yAtFirstFrame: window.__ys[0] ? window.__ys[0][1] : null, finalY: Math.round(scrollY),
      };
    });
    out.push({ round: r, site, hash, w, ...res });
    console.log(r, site.padEnd(5), `#${hash}@${w}`.padEnd(14), JSON.stringify(res));
    await ctx.close();
  }
  await browser.close();
  require('fs').writeFileSync(process.argv[3], JSON.stringify(out, null, 1));
})();
