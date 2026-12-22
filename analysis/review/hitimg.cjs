const { chromium } = require('/home/ari/.npm/_npx/e41f203b7505f1fb/node_modules/playwright');
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
(async () => {
  const browser = await chromium.launch();
  for (const [site, base] of [['live', 'https://komikomi-service.com'], ['local', 'http://localhost:3100']]) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, userAgent: UA, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(base + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);
    console.log(site, JSON.stringify(await page.evaluate(() => [[720, 315], [1080, 270], [360, 405]].map(([x, y]) => document.elementsFromPoint(x, y).filter((e) => e.tagName === 'IMG').map((e) => { const r = e.getBoundingClientRect(); return `${(e.currentSrc || e.src).split('/').pop().slice(0, 40)} ${Math.round(r.width)}x${Math.round(r.height)} pe=${getComputedStyle(e).pointerEvents}`; }))), null, 0));
    console.log(site, 'carousel photos:', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('img')].filter((e) => /hero-slide|slide/i.test(e.currentSrc || e.src)).slice(0, 2).map((e) => { const c = getComputedStyle(e); return `${(e.currentSrc || e.src).split('/').pop().slice(0, 40)} pe=${c.pointerEvents} us=${c.userSelect}`; }))));
    await ctx.close();
  }
  await browser.close();
})();
