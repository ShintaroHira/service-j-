const { chromium } = require('/home/ari/.npm/_npx/e41f203b7505f1fb/node_modules/playwright');
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const base = 'http://localhost:3100', D = 'rv/look/';
(async () => {
  const browser = await chromium.launch();
  const shot = async (w, h, path, file, fn) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, userAgent: UA, reducedMotion: 'reduce' });
    await ctx.addInitScript(() => { const si = window.setInterval; window.setInterval = (f, ms, ...a) => (ms >= 2000 ? 0 : si(f, ms, ...a)); });
    const page = await ctx.newPage();
    await page.goto(base + path, { waitUntil: 'networkidle' });
    await page.evaluate(async () => { for (let y = 0; y <= document.documentElement.scrollHeight; y += 300) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 100)); } scrollTo(0, 0); });
    await page.waitForTimeout(1500);
    await fn(page, D + file);
    await ctx.close();
  };
  await shot(390, 844, '/', 'home-390-first.png', (p, f) => p.screenshot({ path: f }));
  await shot(1440, 900, '/', 'home-1440-first.png', (p, f) => p.screenshot({ path: f }));
  await shot(1440, 900, '/', 'price-1440.png', (p, f) => p.locator('#price').screenshot({ path: f }));
  await shot(390, 844, '/', 'cta-390.png', async (p, f) => { const el = p.locator('section, div').filter({ hasText: 'まずはお気軽にご相談ください' }).last(); await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: f }); });
  await shot(390, 844, '/contact', 'contact-390-first.png', (p, f) => p.screenshot({ path: f }));
  await shot(1440, 900, '/', 'flow-1440.png', (p, f) => p.locator('#flow').screenshot({ path: f }));
  await browser.close();
})();
